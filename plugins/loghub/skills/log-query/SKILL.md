---
name: log-query
description: "Discover LogHub hot/warm log sources and fields, and run bounded Lens SQL/PPL queries for log details, error counts, Top N rankings, and time trends."
---

# LogHub Log Query

LogHub uses the Lens SQL/PPL dialect. Do not assume native Elasticsearch DSL, ClickHouse SQL, or Splunk SPL syntax even when `hot` (Elasticsearch) or `warm` (ClickHouse) sits underneath.

## Query Workflow

1. **Discover sources (`log_sources`)**: Check available `hot` (near-real-time) and `warm` (historical) sources, each `timeField` (typically `timestamp`), supported languages, and `logSources` (`source` display name and `logConfigIds`). Omit `includeDeleted` unless the user explicitly asks to search deleted collection configs.
2. **Discover fields on demand (`log_fields`)**:
   - `message`, `level`, `source`, `log_config_id`, and the catalog `timeField` are fixed base fields. Skip `log_fields` when only searching `message` keywords, counting, sorting, or filtering by `log_config_id`.
   - Whenever filtering or grouping by structured fields (such as service, HTTP status code, or error type), call `log_fields` **with `source`, `from`, `to` (and known `logConfigIds`)** so `extracted.*` dynamic subfields and types are sampled and expanded. Never guess field names or fall back to `message LIKE` when a structured field exists.
3. **Execute bounded queries (`log_query`)**:
   - Pass `source` as `hot` or `warm` (default `hot`).
   - Pass `from` and `to` as timezone-aware ISO 8601 timestamps (for example `2026-12-05T08:00:00+08:00`), with window `> 0` and at most 7 days. The tool automatically enforces `[from, to)` on `timeField` — **do not repeat the same time range filter inside the SQL/PPL query body**.
   - **Never write `FROM hot`, `FROM warm`, or an index/table name**: SQL starts directly with `SELECT ... WHERE ...`; PPL starts directly with `where`, `fields`, or `stats` (no leading `|`).
   - Send a single non-empty read-only query without Markdown fences (max 8,000 chars). Order by `timeField DESC` for "latest N" requests, and use `COUNT(*)` / `stats count()` for totals.

## Lens Dialect Reference

| Task | SQL | PPL |
| --- | --- | --- |
| Select columns | `SELECT field_a, field_b` | `fields field_a, field_b` |
| Exact filter | `WHERE field_a = 'value'` | `where field_a = 'value'` |
| Substring match | `WHERE message LIKE '%timeout%'` | `where like(message, '%timeout%')` |
| Null check | `field_a IS NULL` / `field_a IS NOT NULL` | `isnull(field_a)` / `isnotnull(field_a)` |
| Row count | `COUNT(*) AS total` | `stats count() as total` |
| Group & Top N | `SELECT field_a, COUNT(*) AS total GROUP BY field_a ORDER BY total DESC LIMIT 10` | `stats count() as total by field_a \| sort - total \| head 10` |

- Use single quotes `'value'` for strings.
- For nested fields (`extracted.*`), write `extracted.http.response.status_code` or backtick each segment `` `extracted`.`http`.`response`.`status_code` `` — never wrap the full dotted path in one pair of backticks, never use double quotes, and never append `.keyword`.
- Use PPL `stats count() as total by span(\`timestamp\`, 1h) as time_bucket | sort time_bucket` for time-bucket trends (unquoted units such as `5m`, `1h`, `1d`). Avoid guessing `DATE_TRUNC`, `toStartOfHour`, `HISTOGRAM`, `ILIKE`, or `MATCH`.

## Examples

Latest 3 timeout logs (SQL):
```sql
SELECT `timestamp`, `source`, level, message
WHERE message LIKE '%timeout%'
ORDER BY `timestamp` DESC
LIMIT 3
```

Top 3 sources by 5xx status (SQL, after confirming the field via `log_fields`):
```sql
SELECT `source`, COUNT(*) AS total
WHERE `extracted`.`http`.`response`.`status_code` >= 500 AND `extracted`.`http`.`response`.`status_code` < 600
GROUP BY `source`
ORDER BY total DESC
LIMIT 3
```

Hourly error trend by level (PPL):
```ppl
where level in ('ERROR','FATAL')
| stats count() as total by span(`timestamp`, 1h) as time_bucket, level
| sort time_bucket
```

## Reporting & Limits

- `log_query` returns at most 20 rows per call. Sample row count is not the total; always use `COUNT(*)` / `count()` for totals.
- Inspect `page.hasNext` and `warnings` (including `RESULT_TRUNCATED`) and report the data source, timezone-aware window, key filters, findings, and limitations.
