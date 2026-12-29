# GitLab CE for PicoBot

Developer connector for self-managed GitLab CE 10.0.0 REST v4. Requires Node.js 20+ on the Gateway PATH. No npm install or GitLab-side extension is required.

## Install locally

From this directory on the Gateway host, run

```sh
picobot plugin validate .
picobot plugin add gitlab --path "$PWD" --enable
picobot plugin test gitlab
python3 configure.py https://gitlab.example.org
```

Restart the Gateway after first enabling the plugin. The test checks tool discovery without calling GitLab. To verify the account, ask PicoBot to find a known project, then read a known MR by its project-local IID.

Use a dedicated account with the minimum project access needed. The setup helper prompts for a personal access token without echoing it. It stores the URL and token together in a local plaintext file with permissions 0600 under `~/.picobot/plugin-data/gitlab/connection.json`. For custom data roots or installation IDs pass `--data-dir /path/to/plugin-data/installed-id`. Run setup again to rotate the token. Removing the plugin leaves its data intact. Revoke the token and remove the file when retiring the connector.

HTTPS is the default. Only on a trusted network, `python3 configure.py http://gitlab.internal --allow-http` permits unencrypted traffic. Never send a token over public HTTP. Redirects are rejected. Anyone allowed to use this plugin can read the connected account's accessible projects. Returned code and discussions can reach your configured model provider.

## Permissions

Select a mode with `python3 configure.py https://gitlab.example.org --mode developer`. The helper preserves the selected mode when rotating credentials. You can also change the `mode` field in connection.json. Restart Gateway to refresh tool discovery. Access is checked again on every call. GitLab permissions still apply.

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
