# NFR/SLO register

Use V3 §19 targets and §27.2 crosswalk in `traceability.json`. No uptime or SLA is claimed. Local test observations: DAG cycle/unknown rejection; no overlap in synthetic schedule; stale/replay checks; actual localhost HTTP session/consent deny; bounded synthetic provider request count. AT-53 synthetic 50-task scheduling sample is measured only in Node test environment. Target short voice→draft under 15s not measured. Browser, public deployment, human language review, cost units, restore drill, actual live provider latency and user efficacy are unmeasured. Security and release criteria are not passed simply because subset tests are green. No hosted monitoring or alert service; manual diagnostics and runbooks. Local recovery depends on user-exported JSON; no RPO/RTO guarantee.

## Milestone 4 measured evidence

Local 50-task scheduler 20 samples min 0.1788 ms, median 0.4072 ms, max 2.0737 ms; local HTTP health 15.148 ms. Vercel artifact local verified, no hosted latency, concurrency/throughput, database real storage/recovery, or provider response timing/savings. Fixture identities/DB are not production load tests. See [actual results](../evidence/milestone4-verification.md).

## Development completion phase evidence

100/100 generated 30-task DAG cases valid; 3000 inputs, no unscheduled omission, overlap, or scheduled dependency violation in this corpus. 50 task scheduler 20 runs min 0.3681 ms, median 0.5606 ms, max 1.5010 ms; loopback health one sample 17.572 ms. No live voice-to-draft, user speedup, browser mobile, hosted throughput or production SLO claim. See evidence/development-completion-verification.md and DEVELOPMENT_GAP_AUDIT.md.
