import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { spawn } from 'node:child_process'
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createInterface } from 'node:readline'
import { fileURLToPath } from 'node:url'

test('PicoBot stdio client against GitLab CE 10 REST fixtures', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'gitlab-test-'))
  const token = 'fixture-token-928'
  const requests = []
  let status = 200
  let body = []
  const writes = []
  const server = createServer(async (req, res) => {
    if (req.method !== 'GET') {
      let raw = ''
      for await (const chunk of req) raw += chunk
      writes.push([req.method, req.url, raw && JSON.parse(raw)])
    }
    assert.equal(req.headers['private-token'], token)
    requests.push(req.url)
    res.writeHead(req.method === 'DELETE' ? 204 : status, { 'X-Next-Page': '2', Location: '/redirect' })
    res.end(JSON.stringify(body))
  })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const root = fileURLToPath(new URL('.', import.meta.url))
  const manifest = JSON.parse(await readFile(join(root, 'mcp.json'), 'utf8'))
  const args = manifest.mcpServers.gitlab.args.map(arg => arg.replace('${PLUGIN_ROOT}', root))
  // The macOS Gateway sandbox forbids realpath probes of the plugin's ancestors.
  for (const flag of ['--preserve-symlinks-main', '--preserve-symlinks']) assert.ok(args.includes(flag))
  const child = spawn(process.execPath, args,
    { env: { PLUGIN_DATA: dir }, stdio: ['pipe', 'pipe', 'inherit'] })
  t.after(async () => {
    child.kill()
    server.close()
    await rm(dir, { recursive: true })
  })
  const replies = createInterface({ input: child.stdout })[Symbol.asyncIterator]()
  let id = 0
  async function call(name, args = {}, confirmed = false) {
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: ++id, method: 'tools/call',
      params: { name, arguments: args, _meta: { "io.picobot/confirmed": confirmed } } }) + '\n')
    const reply = JSON.parse((await replies.next()).value)
    assert.equal(reply.id, id)
    assert.ok(!JSON.stringify(reply).includes(token))
    return reply.result
  }
  const configure = (allow_http, mode) => writeFile(join(dir, 'connection.json'), JSON.stringify({
    url: 'http://127.0.0.1:' + server.address().port + '/gitlab/api/v4/', token, allow_http, mode
  }))
  const project = { project_id: 'team/sub/app' }
  await t.test('requires a connection and explicit insecure transport opt-in', async () => {
    assert.equal((await call('list_projects')).isError, true)
    await configure(false)
    assert.equal((await call('list_projects')).isError, true)
    assert.equal(requests.length, 0)
    await configure(true)
  })
  await t.test('uses changes with IID, tolerates missing fields and retains overflow', async () => {
    body = { overflow: true, changes: [{ new_path: 'a', diff: '+ok' }, { new_path: 'b' }] }
    const result = await call('get_merge_request_diffs', { ...project, merge_request_iid: 4, file_path: 'a' })
    assert.equal(requests.at(-1), '/gitlab/api/v4/projects/team%2Fsub%2Fapp/merge_requests/4/changes')
    assert.deepEqual(JSON.parse(result.content[0].text), { overflow: true, changes: [body.changes[0]] })
  })
  await t.test('decodes file contents and escapes paths and refs', async () => {
    body = { encoding: 'base64', content: Buffer.from('示例').toString('base64') }
    const result = await call('get_file_contents', { project_id: '42', file_path: 'a/b c', ref: 'fix/a&b' })
    assert.equal(JSON.parse(result.content[0].text).content, '示例')
    assert.equal(requests.at(-1), '/gitlab/api/v4/projects/42/repository/files/a%2Fb%20c?ref=fix%2Fa%26b')
  })
  await t.test('routes project, repository, issue and CI reads to REST v4', async () => {
    body = []
    const cases = [
      ['get_project', {}, ''],
      ['list_branches', {}, '/repository/branches'],
      ['list_commits', { ref_name: 'main' }, '/repository/commits?ref_name=main'],
      ['get_commit_diff', { sha: 'a1b2' }, '/repository/commits/a1b2/diff'],
      ['get_branch_diffs', { from: 'main', to: 'fix' }, '/repository/compare?from=main&to=fix'],
      ['list_merge_requests', { state: 'opened' }, '/merge_requests?state=opened'],
      ['get_merge_request', { merge_request_iid: 7 }, '/merge_requests/7'],
      ['list_merge_request_notes', { merge_request_iid: 7 }, '/merge_requests/7/notes'],
      ['list_issues', { state: 'closed' }, '/issues?state=closed'],
      ['get_issue', { issue_iid: 3 }, '/issues/3'],
      ['list_pipelines', {}, '/pipelines'],
      ['list_pipeline_jobs', { pipeline_id: 9 }, '/pipelines/9/jobs']
    ]
    for (const [name, args, path] of cases) {
      const result = await call(name, { project_id: '10', ...args })
      assert.ok(!result.isError, name)
      assert.equal(requests.at(-1), '/gitlab/api/v4/projects/10' + path)
    }
  })
  await t.test('paginates and removes secrets', async () => {
    body = [{ id: 1, runners_token: 'sensitive', description: token }]
    const result = await call('list_projects', { search: 'a&b', per_page: 5 })
    assert.deepEqual(JSON.parse(result.content[0].text), {
      items: [{ id: 1, description: '[REDACTED]' }], next_page: '2'
    })
    assert.equal(requests.at(-1), '/gitlab/api/v4/projects?search=a%26b&per_page=5')
  })
  async function list() {
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: ++id, method: 'tools/list' }) + '\n')
    return JSON.parse((await replies.next()).value).result.tools
  }
  await t.test('default developer mode exposes scoped writes, not file edits or branch deletion', async () => {
    const available = await list()
    assert.equal(available.length, 23)
    assert.equal(available.find(t => t.name === 'merge_merge_request')._meta['io.picobot/requireConfirmation'], true)
    const cases = [
      ['create_merge_request', 'POST', '/merge_requests', {}, { source_branch: 'fix', target_branch: 'main', title: 'fix' }],
      ['update_merge_request', 'PUT', '/merge_requests/4', { merge_request_iid: 4 }, { title: 'new' }],
      ['close_merge_request', 'PUT', '/merge_requests/4', { merge_request_iid: 4 }, {}, { state_event: 'close' }],
      ['create_merge_request_note', 'POST', '/merge_requests/4/notes', { merge_request_iid: 4 }, { body: 'review' }],
      ['create_issue', 'POST', '/issues', {}, { title: 'issue' }],
      ['update_issue', 'PUT', '/issues/3', { issue_iid: 3 }, { description: 'update' }],
      ['create_branch', 'POST', '/repository/branches', {}, { branch: 'fix', ref: 'main' }]
    ]
    for (const [name, method, path, keys, fields, expected = fields] of cases) {
      const result = await call(name, { project_id: '8', ...keys, ...fields })
      assert.ok(!result.isError, name)
      assert.deepEqual(writes.at(-1), [method, '/gitlab/api/v4/projects/8' + path, expected])
    }
    const count = requests.length
    for (const [name, fields] of [['delete_branch', { branch: 'fix' }],
      ['update_file', { branch: 'fix', content: 'x', file_path: 'a', commit_message: 'fix' }],
      ['update_merge_request', { merge_request_iid: 4 }],
      ['create_merge_request_note', { merge_request_iid: 4, body: 'ok\n/merge' }]]) {
      assert.equal((await call(name, { ...project, ...fields }, true)).isError, true)
    }
    assert.equal(requests.length, count)
  })
  await t.test('merge requires host approval and exact open MR head and target', async () => {
    const sha = 'a'.repeat(40)
    const args = { project_id: '9', merge_request_iid: 5, sha, target_branch: 'main' }
    const count = writes.length
    assert.equal((await call('merge_merge_request', args)).isError, true)
    assert.equal((await call('merge_merge_request', { ...args, _meta: { 'io.picobot/confirmed': true } })).isError, true)
    for (const change of [{ sha: 'b'.repeat(40) }, { target_branch: 'other' }, { state: 'closed' }]) {
      body = { ...args, state: 'opened', ...change }
      assert.equal((await call('merge_merge_request', args, true)).isError, true)
    }
    assert.equal(writes.length, count)
    body = { ...args, state: 'opened' }
    assert.ok(!(await call('merge_merge_request', args, true)).isError)
    assert.deepEqual(writes.at(-1), ['PUT', '/gitlab/api/v4/projects/9/merge_requests/5/merge',
      { sha, should_remove_source_branch: false }])
  })
  await t.test('full mode updates files and protects default and protected branches', async () => {
    await configure(true, 'full')
    assert.equal((await list()).length, 25)
    const file = { branch: 'fix', content: '', commit_message: 'empty' }
    assert.ok(!(await call('update_file', { project_id: '9', ...file, file_path: 'src/a' })).isError)
    assert.deepEqual(writes.at(-1), ['PUT', '/gitlab/api/v4/projects/9/repository/files/src%2Fa', file])
    const args = { project_id: '9', branch: 'fix' }
    const count = writes.length
    assert.equal((await call('delete_branch', args)).isError, true)
    for (const change of [{ protected: true }, { default_branch: 'fix' }]) {
      body = { name: 'fix', default_branch: 'main', protected: false, ...change }
      assert.equal((await call('delete_branch', args, true)).isError, true)
    }
    assert.equal(writes.length, count)
    body = { name: 'fix', default_branch: 'main', protected: false }
    assert.ok(!(await call('delete_branch', args, true)).isError)
    assert.deepEqual(writes.at(-1), ['DELETE', '/gitlab/api/v4/projects/9/repository/branches/fix', ''])
  })
  await t.test('rejects writes, traversal and unknown parameters before network access', async () => {
    await configure(true, 'invalid')
    assert.equal((await call('create_issue', { ...project, title: 'a' })).isError, true)
    await configure(true, 'readonly')
    assert.equal((await list()).length, 15)
    const count = requests.length
    assert.equal((await call('create_issue', { ...project, title: 'a' }, true)).isError, true)
    for (const [name, args] of [['create_issue', project], ['get_project', { project_id: '%252e%252e' }],
      ['list_projects', { url: 'https://example.org' }], ['list_issues', { ...project, page: -1 }]]) {
      assert.equal((await call(name, args)).isError, true)
    }
    assert.equal(requests.length, count)
  })
  await t.test('never follows redirects or returns error bodies', async () => {
    body = { error: token }
    const count = requests.length
    for (status of [302, 401, 403, 404]) {
      const result = await call('list_projects')
      assert.equal(result.isError, true)
      assert.match(result.content[0].text, new RegExp('HTTP ' + status))
    }
    assert.equal(requests.length, count + 4)
  })
})

test('host inputs verify the selected account before initialize', async t => {
  const server = createServer((req, res) => {
    assert.equal(req.url, '/path/api/v4/user')
    if (req.headers['private-token'] === 'good-fixture') res.end('{"id":21}')
    else { res.writeHead(401); res.end('bad-fixture') }
  })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  t.after(() => server.close())
  const url = 'http://127.0.0.1:' + server.address().port + '/path'
  for (const [token, http, ok] of [['good-fixture', 'true', true], ['bad-fixture', 'true', false], ['good-fixture', 'false', false]]) {
    const child = spawn(process.execPath, [fileURLToPath(new URL('server.mjs', import.meta.url))], {
      env: { GITLAB_API_URL: url, GITLAB_PERSONAL_ACCESS_TOKEN: token, GITLAB_PERMISSION_MODE: 'readonly', GITLAB_ALLOW_HTTP: http }
    })
    t.after(() => child.kill())
    const replies = createInterface({ input: child.stdout })[Symbol.asyncIterator]()
    child.stdin.write('{"jsonrpc":"2.0","id":1,"method":"initialize"}\n')
    const { value } = await replies.next()
    assert.ok(!value.includes(token))
    assert.equal(!!JSON.parse(value).result, ok)
    if (ok) {
      child.stdin.write('{"jsonrpc":"2.0","id":2,"method":"tools/list"}\n')
      assert.equal(JSON.parse((await replies.next()).value).result.tools.length, 15)
    }
    child.stdin.end()
  }
})
