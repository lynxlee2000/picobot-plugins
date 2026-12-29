# PicoBot Plugins

Native [Agent Plugins](https://agent-plugins.org/) packages for PicoBot. [Browse the catalog](marketplace.json).

## Google Workspace

| Plugin | Default access |
| --- | --- |
| [Gmail](plugins/gmail) | Read mail and send approved messages |
| [Calendar](plugins/google-calendar) | Read calendars and events |
| [Drive](plugins/google-drive) | Search and read files |
| [Docs](plugins/google-docs) | Read documents |
| [Sheets](plugins/google-sheets) | Read spreadsheets |
| [Slides](plugins/google-slides) | Read presentations |

These packages connect directly to Google Workspace MCP servers. PicoBot manages client registration and tokens outside the packages. Each service requires its own consent and enabled Google APIs. A testing OAuth application only allows listed test users.

## More connectors

| Plugin | Category | Connection |
| --- | --- | --- |
| [飞书](plugins/feishu) | Productivity | OAuth |
| [Lark](plugins/lark) | Productivity | OAuth |
| [Notion](plugins/notion) | Productivity | OAuth |
| [Todoist](plugins/todoist) | Productivity | OAuth |
| [Trello](plugins/trello) | Productivity | OAuth |
| [GitHub](plugins/github) | Developer Tools | Bearer token · read-only |
| [GitLab CE](plugins/gitlab) | Developer Tools | Local Node.js · developer mode · confirmed merges |
| [LogHub](plugins/loghub) | Developer Tools | Bearer token · Storage & Agent |
| [Wind](plugins/wind) | Developer Tools | Bearer token · Metrics & Work Ticket |
| [Linear](plugins/linear) | Developer Tools | OAuth · read-only |
| [Context7](plugins/context7) | Developer Tools | Public, optional OAuth or API key |
| [DeepWiki](plugins/deepwiki) | Developer Tools | Public |
| [Microsoft Learn](plugins/microsoft-learn) | Developer Tools | Public |
| [AWS Knowledge](plugins/aws-knowledge) | Developer Tools | Public |
| [Cloudflare Docs](plugins/cloudflare-docs) | Developer Tools | Public |
| [Vercel](plugins/vercel) | Developer Tools | OAuth |
| [Figma](plugins/figma) | Design | OAuth |
| [Excalidraw](plugins/excalidraw) | Design | Public |
| [Supabase](plugins/supabase) | Data & AI | OAuth · read-only |
| [PostHog](plugins/posthog-mcp) | Data & AI | OAuth |
| [Hugging Face](plugins/huggingface) | Data & AI | OAuth |

Public tools send queries to the listed service without a sign-in. For OAuth, check the account and permissions before granting access. For GitHub, choose **Configure authentication → Bearer Token** and use a fine-grained token scoped to the repositories you need. The read-only label refers to the configured endpoint. Other services may also expose write tools.

## Develop a plugin

1. Create a directory under `plugins/` named after the lowercase plugin slug. Use an existing package for the layout.
2. Add an Agent Plugins 1.1.0 `plugin.json`, a license and an icon under `assets/`. Include a description, relevant keywords, support links and example prompts. Add `mcp.json` and/or `skills/<name>/SKILL.md`. Never commit credentials or user data.
3. Test the directory as a local plugin in PicoBot. Review the service domain, consent requirements and advertised capabilities.
4. Add the slug and display category to [categories.json](categories.json). Its order determines which plugins appear first when browsing all sources. Use `Data` for the Data & AI group.
5. Run `python3 scripts/catalog.py` and `python3 scripts/catalog.py --check`. Commit the package and regenerated catalog together. Publishing to main updates the PicoBot source after its cache expires.

## Attribution

The first six packages are adapted from [cursor/plugins](https://github.com/cursor/plugins/tree/3f7f415a493a0d5d42c8a178469f0146e8e7f6a1/third_party). The initial commit preserves the original packages. Each keeps its MIT notice and original logo. The other package READMEs identify their service, icon source and applicable notices. Our original contributions use the [MIT license](LICENSE). Product names and marks are for identification and do not imply endorsement.

## Example prompts

Use `io.picobot` as the extension key in both `plugin.json` and `mcp.json`. Keep prompt suggestions in `plugin.json`. The catalog generator copies the preview fields and excludes hooks. Use up to six short prompts per language, each at most 400 characters. The default list is shown when a translation is unavailable.

```json
{
  "extensions": {
    "io.picobot": {
      "example_prompts": ["Summarize unread mail from this week."],
      "example_prompts_i18n": {
        "zh-Hans": ["整理本周未读邮件。"]
      }
    }
  }
}
```
