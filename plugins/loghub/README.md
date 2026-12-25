# LogHub

Query LogHub hot/warm logs (Lens SQL/PPL) and Prometheus metrics, inspect authorized hosts, and validate or preview collection pipelines via Streamable HTTP MCP.

## Connect

In PicoBot, choose **Plugins → PicoBot → LogHub** and install the package.

1. Sign in to LogHub and create a Personal API Token (`lh_pat_...`) under **个人中心 → API 令牌** (User Center → API Tokens).
2. In PicoBot, open the installed **LogHub** plugin and choose **Configure authentication → Bearer Token** for both the `storage` and `agent` services (中文设置路径：「配置认证 → Bearer 令牌」).
3. Paste only the token value in the secure field. Do not send tokens in chat, the plugin directory, or server URLs.

The Gateway connects directly to the LogHub test environment via Streamable HTTP:

- **Storage (`storage`)**: `http://ubuntu.lan:8088/storage/mcp` — read-only log queries (`log_sources`, `log_fields`, `log_query`), Prometheus metrics (`metric_sources`, `metric_metadata`, `metric_query`), and JDBC datasource metadata (`jdbc_datasource_tables`, `jdbc_datasource_fields`).
- **Agent (`agent`)**: `http://ubuntu.lan:8088/agent/mcp` — read-only host asset/file/process/service/port inspection (`agent_host_*`), collection catalog/validation/preview (`agent_collection_catalog`, `agent_collection_describe`, `agent_collection_validate`, `agent_collection_preview_text`, `agent_collection_preview_jdbc`, `agent_collection_get_processors`), and write actions (`agent_collection_create`, `agent_collection_update_processors`).

Write operations (`agent_collection_create` and `agent_collection_update_processors`) require explicit user confirmation and the user's LogHub RBAC permissions. New collection configs are saved in a disabled state and are not automatically deployed to hosts.

## Try it

- List my accessible LogHub log sources and check error counts over the past hour.
- Find the top 5 services with 5xx responses in the last 30 minutes and summarize the trend.
- Check current Prometheus CPU usage top 5 hosts and recent request rate.
- Inspect authorized hosts, list running services, and preview a Filebeat parser on a sample log.
- 列出我有权查询的 LogHub 日志来源，统计最近一小时各级别日志数量。
- 排查最近 30 分钟错误或 5xx 突增的来源，按时间桶分析趋势并给出样例。
- 查询当前 Prometheus 中主机 CPU 使用率 Top 5 和接口请求速率。
- 查看已授权主机及服务状态，帮我预览并校验一份 Filebeat 日志采集配置。

## Attribution

LogHub connector, static brand icon, and operational skills adapted for PicoBot from the LogHub platform. See [LICENSE](LICENSE).
