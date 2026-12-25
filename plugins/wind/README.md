# Wind

Monitor wind farm SCADA metrics and historical trends, inspect single-turbine subsystem readings and alarms, manage SCADA alarm rules, and handle disposition todos and OMS wind mechanical work tickets via Streamable HTTP MCP.

## Connect

In PicoBot, choose **Plugins → PicoBot → Wind** and install the package.

1. Sign in to the Wind (新易智巡 / LogHub Wind) platform and create a Personal API Token (`lh_pat_...`) under **个人中心 → API 令牌** (User Center → API Tokens).
2. In PicoBot, open the installed **Wind** plugin and choose **Configure authentication → Bearer Token** for both the `metrics` and `work-ticket` services (中文设置路径：「配置认证 → Bearer 令牌」).
3. Paste only the token value in the secure field. Do not send tokens in chat, the plugin directory, or server URLs.
4. For OMS work ticket listing, form options, and draft creation (`oms_list_wind_mechanical_tickets`, `get_work_ticket_form_options`, `create_work_ticket_draft`), ensure your platform user has bound an OMS (云上风电) account in the Wind platform.

The Gateway connects directly to the Wind test environment via Streamable HTTP:

- **Metrics (`metrics`)**: `http://192.168.105.237/api/metrics/mcp` — read-only SCADA indicator catalog, instant/range PromQL queries, wind farm overview, single-turbine subsystem monitoring & subsystem alarms, active SCADA alarms, alarm details, rule queries & dry-run validation (`metrics_search_indicators`, `metrics_query_instant`, `metrics_query_range`, `metrics_get_overview`, `metrics_get_turbine_subsystems`, `metrics_get_turbine_subsystem_alarms`, `metrics_search_alarms`, `metrics_get_alarm_detail`, `metrics_search_alarm_rules`, `metrics_get_alarm_rule`, `metrics_validate_alarm_rule`), plus write actions (`metrics_create_alarm_rule`, `metrics_update_alarm_rule`, `metrics_set_alarm_rule_status`, `metrics_delete_alarm_rule`).
- **Work Ticket (`work-ticket`)**: `http://192.168.105.237/api/work-ticket/mcp` — read-only turbine lookup, disposition todos & summary & alarm candidates, work ticket form options, and OMS wind mechanical work ticket list (`list_work_ticket_turbines`, `list_disposition_todos`, `get_disposition_todo_summary`, `get_disposition_todo`, `list_disposition_todo_alarm_candidates`, `get_work_ticket_form_options`, `oms_list_wind_mechanical_tickets`), plus write actions (`create_disposition_todo`, `update_disposition_todo`, `delete_disposition_todo`, `create_work_ticket_draft`).

All write and delete operations require explicit user confirmation and the user's RBAC permissions.

## Try it

- Show the wind farm overview and summarize all currently active SCADA alarms by turbine and severity.
- Inspect turbine 3 subsystem readings (SCADA Web, fire, bolt, CMS vibration) and list any active subsystem alarms.
- Search gearbox-related SCADA indicators and check the 24-hour trend for turbine 13.
- List my open disposition todos and OMS-linked wind mechanical work tickets.
- 查看当前风场运行概览，并按机组和告警颜色汇总触发中的 SCADA 告警。
- 查询 3 号机组的专项监测数据（SCADA Web、消防、螺栓、CMS 振动）和当前专项告警。
- 搜索齿轮箱相关的 SCADA 指标，并查看 13 号机组最近 24 小时的变化趋势。
- 查看当前处置待办统计，以及我名下已关联 OMS 的风力机械工作票状态。

## Attribution

Wind connector, static wind turbine icon, and operational skills adapted for PicoBot from the Wind / LogHub platform. See [LICENSE](LICENSE).
