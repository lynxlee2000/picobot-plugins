# Google Slides

Review presentations and turn slides into concise speaker notes.

Install **Google Slides** from PicoBot, then choose **Sign in** and select a Google account.
The plugin connects to [Google Workspace MCP](https://developers.google.com/workspace/guides/configure-mcp-servers) at `https://slidesmcp.googleapis.com/mcp/v1`.
The default permissions are `https://www.googleapis.com/auth/presentations.readonly`. Your Google Cloud project must enable the product and its MCP API.
The privacy and terms links in the manifest describe Google’s service. Your chosen Gateway and model provider also process tool results.

## Try it

- Review this presentation and flag claims that need evidence.
- 把这份演示文稿整理成逐页演讲提纲。

Derived from [Cursor’s Google Slides plugin](https://github.com/cursor/plugins/tree/3f7f415a493a0d5d42c8a178469f0146e8e7f6a1/third_party/google-slides) v1.1.1. See [LICENSE](LICENSE).
