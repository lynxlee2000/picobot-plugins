# GitLab CE for PicoBot

Developer connector for self-managed GitLab CE 10.0.0 REST v4. Requires Node.js 20+ on the Gateway PATH. No npm install or GitLab-side extension is required.

## Connect in PicoBot

Install the plugin and open **Settings → Plugins → GitLab CE → Set up**.
Enter the instance URL and a personal access token with the GitLab `api` scope.
Use a dedicated account with the minimum project access needed. Select the mode
and save. The plugin checks `GET /api/v4/user` at startup before exposing tools.
Only use the HTTP option on a trusted network. HTTP sends the token unencrypted.

Use **Service settings** to rotate the token or change modes. Enter a new token
when changing the instance address. Anyone allowed to use this plugin shares
the connected account's access. Returned data may reach your model provider.

## Upgrading

Gateways supporting server inputs store credentials separately from the package.
If you used configure.py before, enter your existing connection details in PicoBot.
It never reads a token from the old connection file for a new URL. After confirming
the new setup, remove the legacy connection.json from the plugin data directory.
For older hosts without input support, the standalone server still supports
`python3 configure.py https://gitlab.example.org` in this source directory.

## Permissions

| Mode | Tools | Operations |
| --- | --- | --- |
| readonly | 15 | Queries only |
| developer (default, including existing configurations without mode) | 23 | Queries, create/edit/close MR, post MR comments, create/edit issues, create branches and merge after confirmation |
| full | 25 | Developer tools plus editing existing files and confirmed branch deletion |

**Upgrade from 1.0** Set mode to `readonly` before upgrading if you need to retain read-only behavior. All agents allowed to use this plugin share its GitLab account. Developer writes other than merging do not require a separate plugin prompt. In full mode file updates commit directly to the selected branch. Limit branch access in GitLab.

The Gateway must support the MCP tool metadata `io.picobot/requireConfirmation`. Merge and branch deletion fail closed without a host confirmation, including older Gateways. The confirmation shows project and arguments. The plugin checks the open MR, target branch and reviewed head immediately before sending the merge with the SHA. GitLab 10 checks the SHA atomically but has no target-branch precondition. The plugin requests retention of the source branch. Default and protected branches are excluded from deletion. Never retry an uncertain write without checking GitLab first.

## Compatibility

The 15 read tools cover projects, branches, commits, comparisons, text files, merge requests and notes, issues, pipelines and jobs. Use numeric project IDs when a proxy rejects encoded slashes. The connector uses PRIVATE-TOKEN, the MR changes endpoint and explicit file refs. It accepts sparse GitLab 10 responses, preserves overflow when present and does not depend on GraphQL, /diffs or the GitLab-hosted MCP server. No job traces or arbitrary API calls.

List results include next_page when provided by GitLab. Reduce per_page for long lists. For MR changes use file_path to narrow output. Responses over 8 MiB are rejected and text after 64,000 characters is marked truncated. The server cannot recover changes omitted by GitLab.

Run `node --test server.test.mjs` for local fixtures. No production credentials are used by these tests.

## Attribution

Adapted from [zereight/gitlab-mcp v3.5.4](https://github.com/zereight/gitlab-mcp/tree/v3.5.4), particularly utils/url.ts and tools/merge-request-diffs.ts. See LICENSE.zereight. This is a reduced standalone implementation with a PicoBot skill and a custom stdio server. The original branch icon and PicoBot additions are MIT licensed.
