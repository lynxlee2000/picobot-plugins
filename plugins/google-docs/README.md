# Google Docs

Read documents and extract decisions, questions and next steps.

Install **Google Docs** from PicoBot, then choose **Sign in** and select a Google account.
The plugin connects to [Google Workspace MCP](https://developers.google.com/workspace/guides/configure-mcp-servers) at `https://docsmcp.googleapis.com/mcp/v1`.
The default permissions are `https://www.googleapis.com/auth/documents.readonly`. Your Google Cloud project must enable the product and its MCP API.
The privacy and terms links in the manifest describe Google’s service. Your chosen Gateway and model provider also process tool results.

## Try it

- Summarize this Google Doc by section.
- Extract action items and owners from these meeting notes.
- Which decisions still need approval in this proposal?
- 按章节概括这份 Google 文档。
- 从这份会议记录里提取行动项和负责人。
- 这份提案里还有哪些决定需要审批？

Derived from [Cursor’s Google Docs plugin](https://github.com/cursor/plugins/tree/3f7f415a493a0d5d42c8a178469f0146e8e7f6a1/third_party/google-docs) v1.1.1. See [LICENSE](LICENSE).
