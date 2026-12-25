# PicoBot Plugins

Native [Agent Plugins](https://agent-plugins.org/) packages for PicoBot. [Browse the catalog](marketplace.json).

| Plugin | Default access |
| --- | --- |
| [Gmail](plugins/gmail) | Read mail and send approved messages |
| [Calendar](plugins/google-calendar) | Read calendars and events |
| [Drive](plugins/google-drive) | Search and read files |
| [Docs](plugins/google-docs) | Read documents |
| [Sheets](plugins/google-sheets) | Read spreadsheets |
| [Slides](plugins/google-slides) | Read presentations |

These packages connect directly to Google Workspace MCP servers. PicoBot manages client registration and tokens outside the packages. Each service requires its own consent and enabled Google APIs. A testing OAuth application only allows listed test users.

## Develop a plugin

1. Create a directory under `plugins/` named after the lowercase plugin slug. Use an existing package for the layout.
2. Add an Agent Plugins 1.1.0 `plugin.json`, a license and an icon under `assets/`. Include a description, relevant keywords, support links and example prompts. Add `mcp.json` and/or `skills/<name>/SKILL.md`. Never commit credentials or user data.
3. Test the directory as a local plugin in PicoBot. Review the service domain, consent requirements and advertised capabilities.
4. Run `python3 scripts/catalog.py` and `python3 scripts/catalog.py --check`. Commit the package and regenerated catalog together. Publishing to main updates the PicoBot source after its cache expires.

## Attribution

The first six packages are adapted from [cursor/plugins](https://github.com/cursor/plugins/tree/3f7f415a493a0d5d42c8a178469f0146e8e7f6a1/third_party). The initial commit preserves the original packages. Each keeps its MIT notice and original logo. Product names and marks belong to their respective owners. This project is independent of Google and Cursor.

## Example prompts

Keep prompt suggestions in `plugin.json`. The catalog generator copies the preview fields and excludes hooks. Use up to six short prompts per language, each at most 400 characters. The default list is shown when a translation is unavailable.

```json
{
  "extensions": {
    "com.sipeed.picoclaw": {
      "example_prompts": ["Summarize unread mail from this week."],
      "example_prompts_i18n": {
        "zh-Hans": ["整理本周未读邮件。"]
      }
    }
  }
}
```
