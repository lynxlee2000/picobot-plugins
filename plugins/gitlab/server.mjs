// REST subset adapted from zereight/gitlab-mcp v3.5.4, especially
// tools/merge-request-diffs.ts. GitLab 10 returns changes inside the MR.
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createInterface } from 'node:readline'
import { normalizeGitLabApiUrl, encodeGitLabPathSegment as segment } from './url.mjs'

const text = { type: 'string', minLength: 1, maxLength: 1024 }
const id = { type: 'integer', minimum: 1 }
const page = { page: id, per_page: { ...id, maximum: 100 } }
const project = { project_id: { ...text, description: 'Numeric ID as a string or group/project' } }
const mr = { ...project, merge_request_iid: id }
const state = { ...text, enum: ['opened', 'closed', 'all'] }
const tools = new Map()

function tool(name, description, path, required = {}, query = {}, transform = data => data, local = {}) {
  const inputSchema = {
    type: 'object', properties: { ...required, ...query, ...local },
    required: Object.keys(required), additionalProperties: false
  }
  tools.set(name, { spec: { name, description, inputSchema }, path, query, transform })
}

tool('list_projects', 'Find accessible projects by name.', '/projects', {}, { search: text, ...page })
tool('get_project', 'Read project details and default branch.', '/projects/:project_id', project)
tool('list_branches', 'List repository branches.', '/projects/:project_id/repository/branches', project, page)
tool('list_commits', 'List commits. Use ISO 8601 since/until with timezone.',
  '/projects/:project_id/repository/commits', project, { ref_name: text, since: text, until: text, ...page })
tool('get_commit_diff', 'Read changes for a commit SHA.',
  '/projects/:project_id/repository/commits/:sha/diff', { ...project, sha: text }, page)
tool('get_branch_diffs', 'Compare two refs, from base to target.',
  '/projects/:project_id/repository/compare', { ...project, from: text, to: text }, { from: text, to: text })
tool('get_file_contents', 'Read a text file at a branch, tag or commit.',
  '/projects/:project_id/repository/files/:file_path', { ...project, file_path: text, ref: text },
  { ref: text }, data => {
    if (data.encoding !== 'base64' || typeof data.content !== 'string') throw Error('Expected a base64 file')
    const content = Buffer.from(data.content, 'base64')
    if (content.includes(0)) throw Error('Binary file')
    return { ...data, encoding: 'utf-8', content: content.toString('utf8') }
  })
tool('list_merge_requests', 'List project merge requests.',
  '/projects/:project_id/merge_requests', project, { state: { ...state, enum: [...state.enum, 'merged'] }, ...page })
const mergeRequest = '/projects/:project_id/merge_requests/:merge_request_iid'
tool('get_merge_request', 'Read a merge request by IID.', mergeRequest, mr)
tool('get_merge_request_diffs', 'Read GitLab 10 MR changes. Optionally select one file.',
  mergeRequest + '/changes', mr, {}, (data, args) => {
    if (!Array.isArray(data.changes)) throw Error('Expected MR changes')
    return { overflow: data.overflow ?? null, changes: data.changes.filter(file =>
      !args.file_path || [file.old_path, file.new_path].includes(args.file_path)) }
  }, { file_path: text })
tool('list_merge_request_notes', 'Read merge request comments.', mergeRequest + '/notes', mr, page)
tool('list_issues', 'List project issues.', '/projects/:project_id/issues', project, { state, ...page })
tool('get_issue', 'Read an issue by IID.', '/projects/:project_id/issues/:issue_iid', { ...project, issue_iid: id })
tool('list_pipelines', 'List project pipelines.', '/projects/:project_id/pipelines', project, page)
tool('list_pipeline_jobs', 'List jobs and status for a pipeline.',
  '/projects/:project_id/pipelines/:pipeline_id/jobs', { ...project, pipeline_id: id }, page)

const modes = ['readonly', 'developer', 'full']
const longText = { ...text, maxLength: 30000 }
const fields = { description: longText, assignee_id: id, labels: text }

function write(name, description, method, path, keys, required, optional = {}, options = {}) {
  tool(name, description, path, { ...keys, ...required }, {}, undefined, optional)
  const entry = tools.get(name)
  entry.method = method
  entry.mode = options.mode ?? 'developer'
  entry.bodyKeys = [...Object.keys(required), ...Object.keys(optional)]
  entry.spec.annotations = { readOnlyHint: false, destructiveHint: !!options.confirm }
  if (options.confirm) entry.spec._meta = { 'io.picobot/requireConfirmation': true }
}

write('create_merge_request', 'Open a merge request.', 'POST', '/projects/:project_id/merge_requests',
  project, { source_branch: text, target_branch: text, title: text }, fields)
write('update_merge_request', 'Change MR title, target, description, assignee or labels.', 'PUT',
  mergeRequest, mr, {}, { title: text, target_branch: text, ...fields })
write('close_merge_request', 'Close an MR without merging.', 'PUT', mergeRequest, mr, {})
write('create_merge_request_note', 'Post a plain MR comment without quick actions.', 'POST',
  mergeRequest + '/notes', mr, { body: longText })
write('create_issue', 'Create an issue.', 'POST', '/projects/:project_id/issues', project, { title: text }, fields)
write('update_issue', 'Edit an issue.', 'PUT', '/projects/:project_id/issues/:issue_iid',
  { ...project, issue_iid: id }, {}, { title: text, ...fields, state_event: { ...text, enum: ['close', 'reopen'] } })
const branches = '/projects/:project_id/repository/branches'
write('create_branch', 'Create a branch from a ref.', 'POST', branches, project, { branch: text, ref: text })
write('merge_merge_request', 'Confirm and merge an open MR at the reviewed SHA and target branch.', 'PUT',
  mergeRequest + '/merge', { ...mr, target_branch: text }, { sha: { ...text, pattern: '^[a-f0-9]{40}$' } },
  {}, { confirm: true })
write('update_file', 'Commit a change to an existing text file.', 'PUT',
  '/projects/:project_id/repository/files/:file_path', { ...project, file_path: text },
  { branch: text, content: { ...longText, minLength: 0 }, commit_message: text },
  {}, { mode: 'full' })
write('delete_branch', 'Confirm deletion of a non-default, unprotected branch.', 'DELETE',
  branches + '/:branch', { ...project, branch: text }, {}, {}, { mode: 'full', confirm: true })

// A host configuration is one complete connection. Never pair a new URL
// with a token left in a previous installation's connection file.
const managed = Object.hasOwn(process.env, 'GITLAB_API_URL') &&
  !process.env.GITLAB_API_URL.startsWith('${user_config.')

async function settings() {
  if (managed) return {
    url: process.env.GITLAB_API_URL,
    token: process.env.GITLAB_PERSONAL_ACCESS_TOKEN,
    mode: process.env.GITLAB_PERMISSION_MODE || 'developer',
    allow_http: process.env.GITLAB_ALLOW_HTTP === 'true'
  }
  try {
    return JSON.parse(await readFile(join(process.env.PLUGIN_DATA, 'connection.json'), 'utf8'))
  } catch (error) {
    if (error.code === 'ENOENT') return {}
    throw Error('Invalid GitLab connection.json')
  }
}

function permission(config) {
  if (!config || typeof config !== 'object' || Array.isArray(config)) throw Error('Invalid GitLab configuration')
  const mode = Object.hasOwn(config, 'mode') ? config.mode : 'developer'
  if (!modes.includes(mode)) throw Error('Invalid GitLab mode')
  return mode
}

function allowed(entry, mode) {
  return modes.indexOf(mode) >= modes.indexOf(entry.mode ?? 'readonly')
}

async function listTools() {
  let mode = 'readonly'
  try { mode = permission(await settings()) } catch { /* Calls return the configuration error. */ }
  return Array.from(tools.values()).filter(entry => allowed(entry, mode)).map(entry => entry.spec)
}

function writeBody(name, entry, args) {
  if (name === 'close_merge_request') return { state_event: 'close' }
  if (entry.method === 'DELETE') return
  const body = Object.fromEntries(entry.bodyKeys.filter(k => Object.hasOwn(args, k)).map(k => [k, args[k]]))
  if (!Object.keys(body).length) throw Error('Provide at least one field to update')
  for (const field of ['body', 'description']) {
    if (/^\s*\/[a-z]/im.test(body[field] ?? '')) throw Error('GitLab quick actions are disabled')
  }
  if (name === 'merge_merge_request') body.should_remove_source_branch = false
  return body
}

function validate(schema, args) {
  if (!args || typeof args !== 'object' || Array.isArray(args)) throw Error('Expected arguments object')
  for (const key of schema.required) if (!Object.hasOwn(args, key)) throw Error('Missing ' + key)
  for (const [key, value] of Object.entries(args)) {
    if (!Object.hasOwn(schema.properties, key)) throw Error('Unexpected argument')
    const rule = schema.properties[key]
    if (rule.type === 'integer'
      ? !Number.isSafeInteger(value) || value < 1 || value > (rule.maximum ?? Number.MAX_SAFE_INTEGER)
      : typeof value !== 'string' || (rule.minLength && !value.trim()) || value.length > rule.maxLength ||
        (rule.pattern && !new RegExp(rule.pattern).test(value)) ||
        (rule.enum && !rule.enum.includes(value))) throw Error('Invalid ' + key)
  }
}

function connection(config) {
  if (!config.url) throw Error('Configure GitLab connection.json in PLUGIN_DATA')
  let url
  try { url = new URL(config.url) } catch { throw Error('Invalid GitLab URL') }
  if (url.username || url.password || url.search || url.hash ||
      !(url.protocol === 'https:' || (url.protocol === 'http:' && config.allow_http === true))) {
    throw Error('Use HTTPS or explicitly allow HTTP on a trusted network')
  }
  if (typeof config.token !== 'string' || !config.token.trim()) throw Error('Configure a GitLab token in connection.json')
  return { base: normalizeGitLabApiUrl(url.href), token: config.token.trim() }
}

async function call({ name, arguments: args = {}, _meta }) {
  const entry = tools.get(name)
  if (!entry) throw Error('Unknown GitLab tool')
  validate(entry.spec.inputSchema, args)
  const config = await settings()
  if (!allowed(entry, permission(config))) throw Error('GitLab mode denies this operation')
  if (entry.spec._meta?.['io.picobot/requireConfirmation'] && _meta?.['io.picobot/confirmed'] !== true) {
    throw Error('Interactive PicoBot confirmation required')
  }
  const { base, token } = connection(config)
  const url = new URL(base + entry.path.replace(/:(\w+)/g, (_, key) => segment(args[key])))
  for (const key of Object.keys(entry.query)) {
    if (Object.hasOwn(args, key)) url.searchParams.set(key, args[key])
  }
  const body = entry.method && writeBody(name, entry, args)
  if (name === 'merge_merge_request') {
    const current = await request(url.href.slice(0, -'/merge'.length), token)
    if (current.state !== 'opened' || current.target_branch !== args.target_branch ||
        (current.sha ?? current.diff_refs?.head_sha) !== args.sha) {
      throw Error('MR state, target or SHA changed. Review again before merging.')
    }
  }
  if (name === 'delete_branch') {
    const repo = await request(base + '/projects/' + segment(args.project_id), token)
    const branch = await request(url, token)
    if (!repo.default_branch || branch.name !== args.branch || branch.name === repo.default_branch ||
        branch.protected !== false) throw Error('Cannot delete default, protected or unverified branch')
  }
  const data = await request(url, token, entry.method, body, !!entry.query.page)
  const payload = entry.transform(data, args)
  const output = JSON.stringify(payload, (key, value) =>
    /^(runners_token|private_token|access_token|secret|token|variables)$/i.test(key) ? undefined : value
  ).replaceAll(token, '[REDACTED]')
  return output.length > 64000 ? output.slice(0, 64000) + '\n[truncated: narrow the request]' : output
}

async function request(url, token, method = 'GET', body, paginate = false) {
  const response = await fetch(url, {
    method, body: JSON.stringify(body),
    headers: { 'PRIVATE-TOKEN': token, Accept: 'application/json', 'Content-Type': 'application/json' },
    redirect: 'manual', signal: AbortSignal.timeout(15000)
  })
  if (!response.ok) {
    await response.body?.cancel()
    throw Error('GitLab HTTP ' + response.status + ' (check instance, permissions and project ID)')
  }
  if (response.status === 204) return { success: true }
  const chunks = []
  let size = 0
  for await (const chunk of response.body) {
    size += chunk.length
    if (size > 8 * 1024 * 1024) throw Error('Response exceeds 8 MiB')
    chunks.push(chunk)
  }
  let data
  try { data = JSON.parse(Buffer.concat(chunks).toString()) } catch { throw Error('Expected GitLab JSON') }
  return Array.isArray(data) && paginate
    ? { items: data, next_page: response.headers.get('x-next-page') ?? null } : data
}

async function verifyConnection() {
  const config = await settings()
  permission(config)
  const { base, token } = connection(config)
  const user = await request(base + '/user', token)
  if (!Number.isInteger(user?.id) || user.id < 1) throw Error('Invalid GitLab user')
}

async function handle(line) {
  let request
  try { request = JSON.parse(line) } catch { return }
  if (request?.id == null) return
  const reply = { jsonrpc: '2.0', id: request.id }
  switch (request.method) {
    case 'initialize':
      if (managed) {
        try { await verifyConnection() } catch {
          reply.error = { code: -32001, message: 'Unable to verify the GitLab connection. Check the address and credentials.' }
          break
        }
      }
      reply.result = {
        protocolVersion: request.params?.protocolVersion ?? '2025-06-18', capabilities: { tools: {} },
        serverInfo: { name: 'gitlab', version: '1.2.0' }
      }
      break
    case 'ping': reply.result = {}; break
    case 'tools/list': reply.result = { tools: await listTools() }; break
    case 'tools/call':
      try {
        reply.result = { content: [{ type: 'text', text: await call(request.params ?? {}) }] }
      } catch (error) {
        reply.result = { isError: true, content: [{ type: 'text', text: error.message }] }
      }
      break
    default: reply.error = { code: -32601, message: 'Method not found' }
  }
  console.log(JSON.stringify(reply))
}

for await (const line of createInterface({ input: process.stdin })) await handle(line)
