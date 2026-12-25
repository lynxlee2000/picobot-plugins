# Google Sheets

Read spreadsheet ranges and compare values across tabs.

Install **Google Sheets** from PicoBot, then choose **Sign in** and select a Google account.
The plugin connects to [Google Workspace MCP](https://developers.google.com/workspace/guides/configure-mcp-servers) at `https://sheetsmcp.googleapis.com/mcp/v1`.
The default permissions are `https://www.googleapis.com/auth/spreadsheets.readonly`. Your Google Cloud project must enable the product and its MCP API.
The privacy and terms links in the manifest describe Google’s service. Your chosen Gateway and model provider also process tool results.

## Try it

- Compare monthly sales by region in this sheet.
- Check this table for duplicates and missing values.
- Which categories are over budget in this spreadsheet?
- 对比这张表里各地区本月和上月的销售额。
- 检查这份表格中是否有重复项或缺失值。
- 看一下这张预算表，哪些类别已经超支？

Derived from [Cursor’s Google Sheets plugin](https://github.com/cursor/plugins/tree/3f7f415a493a0d5d42c8a178469f0146e8e7f6a1/third_party/google-sheets) v1.1.1. See [LICENSE](LICENSE).
