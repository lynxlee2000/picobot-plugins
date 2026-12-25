# GitHub

Review pull requests, issues and releases. Choose Bearer Token in authentication settings for read-only access.

## Connect

In PicoBot, choose **Plugins → PicoBot → GitHub** and install the package.

Choose **Configure authentication → Bearer Token** instead of browser registration. Save a fine-grained GitHub personal access token for only the repositories and read permissions you need. Supply just the token in the secure field. Do not put it in chat, the plugin directory or the server URL. The remote endpoint is read-only.

中文设置路径为「配置认证 → Bearer 令牌」。只授权需要访问的仓库和只读权限。不要将令牌发到聊天里。

[Service documentation](https://github.com/github/github-mcp-server) · [Privacy](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement) · [Terms](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service)

The Gateway connects directly to `https://api.githubcopilot.com/mcp/readonly` via Streamable HTTP. Your Gateway and chosen model provider may process tool results.

## Try it

- Compare the latest two releases and flag compatibility risks.
- List pull requests awaiting my review, oldest first.
- Review this pull request and identify missing test cases.
- 总结这个仓库最近两个版本的变化，标出兼容性风险。
- 列出等我评审的拉取请求，按等待时间排序。
- 读一下这个 PR 的改动，列出需要补的测试。

## Attribution

Endpoint adapted from [cursor/plugins](https://github.com/cursor/plugins/tree/3f7f415a493a0d5d42c8a178469f0146e8e7f6a1/third_party/github). The icon is from the same MIT-licensed package. See [LICENSE](LICENSE). All marks belong to their respective owners.
