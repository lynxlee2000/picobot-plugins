# Google Calendar

Review meetings, spot conflicts and find time between events.

Install **Google Calendar** from PicoBot, then choose **Sign in** and select a Google account.
The plugin connects to [Google Workspace MCP](https://developers.google.com/workspace/guides/configure-mcp-servers) at `https://calendarmcp.googleapis.com/mcp/v1`.
The default permissions are `https://www.googleapis.com/auth/calendar.readonly`. Your Google Cloud project must enable the product and its MCP API.
The privacy and terms links in the manifest describe Google’s service. Your chosen Gateway and model provider also process tool results.

## Try it

- Where do my meetings overlap tomorrow?
- Find an open hour on my calendar this week.
- Which meetings next Monday have no joining link?
- 明天的会议有没有时间冲突？
- 查一下这周有哪些时间适合开一小时的会。
- 下周一的会议里，哪些还没附上入会链接？

Derived from [Cursor’s Google Calendar plugin](https://github.com/cursor/plugins/tree/3f7f415a493a0d5d42c8a178469f0146e8e7f6a1/third_party/google-calendar) v1.0.0. See [LICENSE](LICENSE).
