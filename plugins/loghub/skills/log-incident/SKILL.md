---
name: log-incident
description: "Investigate service anomalies and outages in LogHub using log and metric evidence to build a timeline and verify candidate root causes."
---

# LogHub Incident Investigation

1. **Scope the incident**: Clarify the symptoms, affected services or hosts, start time, and any known recent changes.
2. **Compare anomaly vs. baseline**: Query both the incident window and a comparable baseline window via `log_query` (and `metric_query` when Prometheus metrics are available). Group by verified service, level, error type, or status fields confirmed through `log_fields`.
   - Keep trend queries strictly aggregated (one row per time bucket and series dimension).
   - Fetch raw log rows separately as concise, redacted evidence rather than conflating sample rows with totals.
3. **Separate correlation from root cause**: Temporal ordering establishes correlation only; verify candidate root causes with independent evidence (upstream/downstream errors, host processes/services via `agent_host_*`, or metric saturation).
4. **Report clearly**: Summarize the timeline, anomaly distribution, confirmed findings, evidence gaps, and concrete next verification steps. Quote only necessary, redacted log snippets.
