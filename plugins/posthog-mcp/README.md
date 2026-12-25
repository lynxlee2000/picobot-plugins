# PostHog

Analyze conversion, retention and usage trends in a PostHog project.

## Connect

In PicoBot, choose **Plugins → PicoBot → PostHog** and install the package.

Select **Sign in** in the plugin details. Review the account, workspace and requested permissions in the browser. Access depends on your plan and organization settings.

[Service documentation](https://posthog.com/docs/model-context-protocol) · [Privacy](https://posthog.com/privacy) · [Terms](https://posthog.com/terms)

The Gateway connects directly to `https://mcp.posthog.com/mcp` via Streamable HTTP. Your Gateway and chosen model provider may process tool results.

## Try it

- Compare signup-to-activation conversion across the last two weeks.
- Which step loses the most people during onboarding?
- Show the five features with the biggest usage changes this week.
- 对比最近两周从注册到激活的转化率。
- 找出新用户引导流程中流失最多的一步。
- 列出这周使用量变化最大的五个功能。

## Attribution

Endpoint adapted from [cursor/plugins](https://github.com/cursor/plugins/tree/3f7f415a493a0d5d42c8a178469f0146e8e7f6a1/third_party/posthog-mcp). The icon is from the same MIT-licensed package. See [LICENSE](LICENSE). All marks belong to their respective owners.
