# Nonbillable demo and local user guide

## Start

From the project root in Node 24:

```powershell
npm ci --offline
npm run start:review
```

Open http://127.0.0.1:4174/ — explore the public synthetic interactive demo; click Open Aariv for the manual workspace at /app. No credentials, external calls or paid usage. Stop with Ctrl+C. For ordinary local operation use `npm start` (port 4173); it may read existing private configuration, so do not enable paid services casually.

## Flagship local walkthrough

- Select language in Settings. Type “Read notes for 20 minutes; write summary for 30 minutes.” Or use a consented local audio clip/record and manually enter the transcript. Keep live transcription off for this demo.
- Choose manual draft. Edit titles, durations and dependencies; set a realistic future availability window and preview. Edit to show stale-confirmation denial. Confirm only the reviewed candidate.
- Open Focus, start a ready task, complete and review the remaining-time plan. Select a future window if elapsed time makes a candidate invalid.
- Save a fictional source in Knowledge, ask local source-grounded questions, inspect exact quotes and send a reviewed suggestion into Inbox.
- Use Learning to practice a source and schedule recall; inspect reviewed audio script without paid narration.
- Draft a fictional family reminder and review/reject; add a synthetic expense, set budget, inspect exact totals; never enter real financial data in a demonstration.
- In Settings, create and remove a fictional memory preference, export private state and clear/reset only the selected test workspace.

## Reviewer and actual verification

Public hosted visitors can explore the sample without signing in. The full hosted application requires an authorized account. Use the [owner activation checklist](../release/OWNER_ACTIVATION.md), not personal credentials or a bypass secret. No fixture is real Auth or vendor inference. The genuine English flagship has already passed; do not replay it. For novel service verification follow the same owner checklist and review each receipt.
