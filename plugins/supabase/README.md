# Supabase

Inspect schemas and explore database relationships using Supabase read-only mode.

## Connect

In PicoBot, choose **Plugins → PicoBot → Supabase** and install the package.

Select **Sign in** in the plugin details. Review the account, workspace and requested permissions in the browser. Access depends on your plan and organization settings. This endpoint selects the provider’s read-only mode.

[Service documentation](https://supabase.com/docs/guides/ai-tools/mcp) · [Privacy](https://supabase.com/privacy) · [Terms](https://supabase.com/terms)

The Gateway connects directly to `https://mcp.supabase.com/mcp?read_only=true` via Streamable HTTP. Your Gateway and chosen model provider may process tool results.

## Try it

- Map the tables and foreign keys in this development database.
- Which fields could measure new users per week?
- Draft a monthly order count query from the current schema.
- 整理这个开发库里的表和外键关系。
- 哪些字段适合用于统计每周新增用户？
- 根据现有表结构，写一条按月汇总订单量的查询。

## Attribution

Icon from [Simple Icons 16.41.0](https://github.com/simple-icons/simple-icons/blob/16.41.0/icons/supabase.svg) under [CC0](https://creativecommons.org/publicdomain/zero/1.0/). See [LICENSE](LICENSE). All marks belong to their respective owners.
