# Google Drive

Find files across Drive and read their contents and metadata.

Install **Google Drive** from PicoBot, then choose **Sign in** and select a Google account.
The plugin connects to [Google Workspace MCP](https://developers.google.com/workspace/guides/configure-mcp-servers) at `https://drivemcp.googleapis.com/mcp/v1`.
The default permissions are `https://www.googleapis.com/auth/drive.readonly`. Your Google Cloud project must enable the product and its MCP API.
The privacy and terms links in the manifest describe Google’s service. Your chosen Gateway and model provider also process tool results.

## Try it

- Find the newest project brief and link to it.
- List the last five files I edited.
- Find files shared with me this week and group them by owner.
- 找出最新的项目简介，附上原文件链接。
- 列出我最近修改的五个文件。
- 把本周共享给我的文件按所有者分组。

Derived from [Cursor’s Google Drive plugin](https://github.com/cursor/plugins/tree/3f7f415a493a0d5d42c8a178469f0146e8e7f6a1/third_party/google-drive) v1.0.1. See [LICENSE](LICENSE).
