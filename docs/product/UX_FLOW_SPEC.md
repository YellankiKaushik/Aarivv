# User journeys and interface

The native HTML/CSS/ES-module frontend presents ten accessible workspaces through five primary phone tabs and a workspace sheet: Today, Capture, Goals, Inbox, Settings, Focus, Knowledge, Learning, Family and Expenses. Desktop uses corresponding navigation. Actual Chromium acceptance covers 320–1280px application layouts and 320–1440px public landing layouts; actual device, install and assistive-technology checks are separate.

1. **Public demo:** example thought, duration, reviewed schedule, next action and completion/replan; fictional multilingual examples, no API or microphone requests.
2. **Capture:** type or request microphone on user action; cancel/recover permission; admit supported audio; optionally transcribe after consent; editable draft survives navigation. Manual draft remains available with services off.
3. **Review:** edit priorities, deadline, duration, dependencies and source text; preview realistic slots and unscheduled reasons; changes invalidate previous approval.
4. **Today, goals and focus:** next executable action; reverse dependencies and goal progress; start/pause/complete. Completion opens a remaining-time proposal, not silent execution.
5. **Knowledge:** import reviewed text/bounded document results, source-linked retrieval, evidence and shared inbox review. Delete source and its scoped context.
6. **Learning:** selected-source assessment, recall schedule, reviewed script and explicit audio generation/assembly.
7. **Family:** draft multilingual text and reviewed responsibility proposals; no sends; scoped hosted exchange requires authorized member and verification.
8. **Expenses:** explicit reviewed numeric amount/category, confirm record, budget and correction history; no payments.
9. **Settings:** English/Hindi/Telugu, privacy/memory, export/reset, service availability and consent. Hosted login has separate locale persistence; reviewer policy blocks paid/external routes.

See [demo guide](../guides/DEMO.md) and [browser acceptance](../testing/TESTING_AND_EVALUATION.md). Provider results remain proposals, not truth or authorization. No UI redesign is implied by repository reorganization.
