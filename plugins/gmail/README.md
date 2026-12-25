# Gmail

Search and summarize mail, then send messages you approve.

Install **Gmail** from PicoBot, then choose **Sign in** and select a Google account.
The plugin connects to [Google Workspace MCP](https://developers.google.com/workspace/guides/configure-mcp-servers) at `https://gmailmcp.googleapis.com/mcp/v1`.
The default permissions are `https://www.googleapis.com/auth/gmail.readonly`, `https://www.googleapis.com/auth/gmail.send`. Your Google Cloud project must enable the product and its MCP API.
The privacy and terms links in the manifest describe Google’s service. Your chosen Gateway and model provider also process tool results.

## Try it

- Summarize unread mail from this week and flag deadlines.
- 帮我整理今天收到的邮件，列出需要我回复的事项。

Derived from [Cursor’s Gmail plugin](https://github.com/cursor/plugins/tree/3f7f415a493a0d5d42c8a178469f0146e8e7f6a1/third_party/gmail) v1.0.0. See [LICENSE](LICENSE).
