---
name: metric-query
description: "Query Prometheus metrics in LogHub by discovering authorized sources, metric metadata, and labels, then executing standard PromQL instant or range queries."
---

# LogHub Metric Query

Pass standard PromQL expressions directly to `metric_query.promql`, and specify evaluation time or range/step through tool parameters.

## Workflow

1. **Select source (`metric_sources`)**: Use the returned Prometheus datasource `name` (such as `prometheus` or `ds_...`) as `metric_query.source` — never a display label, URL, or metric name. Confirm with the user if multiple Prometheus instances could match; do not combine results across sources.
2. **Confirm metric & labels (`metric_metadata`)**: Use `metric_metadata` with `source` and optional `namePrefix` to check metric name, type, help text, and unit. Run a targeted instant sample query to inspect `@labels` before filtering by `job`, `instance`, `hostname`, `service`, or `status`.
3. **Choose query mode (`metric_query`)**:
   - Current value or Top N: pass `source` and `promql`.
   - Point-in-time value: also pass `time` (timezone-aware ISO 8601).
   - Trend over a range: pass `from`, `to` (timezone-aware ISO 8601), and positive integer `stepSeconds`. Never combine `time` with `from`/`to`/`stepSeconds`.
   - Read `@timestamp`, `@value`, `@labels` (and `@histogram` / `@text` when present).

## PromQL Accuracy Rules

- **Counters**: Compute `rate(counter[5m])` or `increase(counter[window])` per series before `sum by (...)` so counter resets are handled properly.
- **Gauges**: Read current values directly or smooth with `avg_over_time(...)`; do not apply `rate()` to memory/disk gauges. State units clearly and avoid multiplying already-percentage metrics by 100.
- **Ratios**: Match lookback window, source, and grouping labels between numerator and denominator; compute `error_rate / total_rate` rather than averaging per-instance percentages.
- **Latency quantiles**: For classic histograms use `histogram_quantile(0.95, sum by (le, ...) (rate(<metric>_bucket[5m])))`, keeping `le`. Never average per-instance P95 values or treat `_sum / _count` as P95.
- **Top N trends**: In range queries `topk()` can pick different series at each step; resolve the fixed top series first if the user wants the historical trend of the current Top N.

## Limits & Reporting

- `metric_query` returns at most 20 rows. Estimate `series × steps` beforehand and filter labels, aggregate, shorten the window, or increase `stepSeconds` to avoid truncation.
- Inspect `page.hasNext` and `warnings`. Distinguish empty data, missing permissions, resource limits, and true zeros. Never fabricate zero values or silently switch data sources.
