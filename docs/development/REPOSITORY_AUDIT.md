# Repository audit and source provenance

**Current update:** owner-authorized source from all four repositories and official Podcast Generator WAV assembly have been selectively integrated. See [SOURCE_REUSE.md](../SOURCE_REUSE.md) for exact paths, licenses and regression evidence. Historical fresh-only statements below describe earlier phases.

2026-12-26 IST. All four owner URLs were read through the authorized GitHub connector. Direct `git ls-remote` failed DNS, so no clone/build was possible. **Owner confirmed prior-project reuse is not yet approved; fresh implementation only.** No code/assets copied; no upstream repository changed.

## Owner repositories

| Repository | Resolved main commit | Design contribution / disposition |
|---|---|---|
| [Hazlo-OpenSource](https://github.com/YellankiKaushik/Hazlo-OpenSource/tree/e6d10b040874cf135d3aaa66353c9b9ba3b0785a) | `e6d10b040874cf135d3aaa66353c9b9ba3b0785a` | Capture, local persistence and optional Notion. MIT license inspected; fresh capture architecture, not copied. |
| [VaaniPlan](https://github.com/YellankiKaushik/VaaniPlan/tree/b7627fb9b0d54c5d83a77ed37c76df1f9c122d5c) | `b7627fb9b0d54c5d83a77ed37c76df1f9c122d5c` | Voice → timetable concept. Legacy OpenAI/FastAPI; no LICENSE at expected path. Independently implement scheduling with Sarvam. |
| [Retraza-Kaaush](https://github.com/YellankiKaushik/Retraza-Kaaush/tree/160bc18c533953508a2dee6d88867158f22bf217) | `160bc18c533953508a2dee6d88867158f22bf217` | Goal prerequisites, frontier and revision model. README reports protected preview without full live acceptance. No LICENSE at expected path. |
| [Reverse-Engg-VibeSprint](https://github.com/YellankiKaushik/Reverse-Engg-VibeSprint/tree/a58c52921b5eb21287446aff998c196b49e2d100) | `a58c52921b5eb21287446aff998c196b49e2d100` | Alternative frontier/revisions; README reports deployed Gemini/Supabase workflow, not independently reproduced. Same domain type blob as Retraza; choose one fresh domain rather than importing either. No LICENSE at expected path. |

## Pinned inspected paths

| Repository | Path | Blob SHA / outcome |
|---|---|---|
| Hazlo-OpenSource | `src/components/VoiceInput.tsx` | `45eb4ea891334cc51a8b4d45029377d8ab303ae7` (inspected) |
| Hazlo-OpenSource | `src/hooks/useSpeechRecognition.ts` | `b7a068dbd656bb62523b1641990aca4dd7eaf83a` (inspected) |
| Hazlo-OpenSource | `src/utils/taskExtractor.ts` | `14560fb770cab8f89f8a72e3fdbb6336104ab2e0` (inspected) |
| Hazlo-OpenSource | `src/store/useStore.ts` | `3c3364cc824906b0dde2b5cc2854c846c09055ed` (inspected) |
| Hazlo-OpenSource | `src/utils/dateUtils.ts` | `3e6949dc35f18d1a9f024c5162c874a3099bd005` (inspected) |
| Hazlo-OpenSource | `src/types/index.ts` | `7bed275f2ced5dba7157457760e7de708a180e40` (inspected) |
| Hazlo-OpenSource | `api/notion-sync.js` | `534c5cf7e8f9967bf4826fb7b9168fe70c80151a` (inspected) |
| Hazlo-OpenSource | `AGENTS.md` | `ddddc17fb3c64206e9e1eeb513cc791f3cbf464e` (inspected) |
| Hazlo-OpenSource | `LICENSE` | `b9408637c3d83c652a383ad9fbca05147e42abaa` (inspected) |
| Hazlo-OpenSource | `package.json` | `6006062864f9fa1a7deaeaf2a3a1a4727a7cb684` (inspected) |
| VaaniPlan | `backend/main.py` | `95e8555a7244b652955b25e55d9d806256b85bb6` (inspected) |
| VaaniPlan | `index.html` | `b76ca5345c409769efae557007d82f1a366b4ce9` (inspected) |
| VaaniPlan | `README.md` | `4e05f032a9c253996d438b57d6071e07941f7d1f` (inspected) |
| VaaniPlan | `LICENSE` | Unavailable (unavailable) |
| Retraza-Kaaush | `src/domain/frontier.ts` | `61ff346d951646e06180b2e4eace31b814a93547` (inspected) |
| Retraza-Kaaush | `src/domain/types.ts` | `5e696a7c2669dbf1ed7e78ce007b67ac4aae5cfe` (inspected) |
| Retraza-Kaaush | `README.md` | `d66435d29471c8626fe80f2f1b96fd8068dc9db5` (inspected) |
| Retraza-Kaaush | `package.json` | `23c3b2219910164619be3c0a066a1664b7366899` (inspected) |
| Retraza-Kaaush | `LICENSE` | Unavailable (unavailable) |
| Reverse-Engg-VibeSprint | `src/domain/frontier.ts` | `19e9df7e1a02c4ecd3b912e926a344f0fb511ed2` (inspected) |
| Reverse-Engg-VibeSprint | `src/domain/types.ts` | `5e696a7c2669dbf1ed7e78ce007b67ac4aae5cfe` (inspected) |
| Reverse-Engg-VibeSprint | `README.md` | `ed0db07a73d034ba61c9448858540f706a1511ee` (inspected) |
| Reverse-Engg-VibeSprint | `package.json` | `b33fb8a9bd1cecab65279c3f52367198437021be` (inspected) |
| Reverse-Engg-VibeSprint | `LICENSE` | Unavailable (unavailable) |
| Reverse-Engg-VibeSprint | `docs/PRODUCTION_RELEASE_VERIFICATION.md` | Unavailable (unavailable) |

The connector returned bounded file excerpts and README contents. No independent upstream build or full tree inspection; pinned audit remains partial. In particular, both variants' provider/persistence contracts require deeper audit if reuse becomes authorized. Their reported release evidence is not Aariv evidence.

## External reference register

| Repository | Pinned commit | License evidence | Disposition |
|---|---|---|---|
| [sarvamai/sarvam-ai-cookbook](https://github.com/sarvamai/sarvam-ai-cookbook/tree/e0bddbe1eccfc0aa75d7bde2a14438c082258596) | `e0bddbe1eccfc0aa75d7bde2a14438c082258596` | Apache-2.0 | Inspected metadata / bounded README, no code adopted; see integration register. |
| [pipecat-ai/pipecat](https://github.com/pipecat-ai/pipecat/tree/7d96b511273d93a84ba1a1c762a89ea3a70477e1) | `7d96b511273d93a84ba1a1c762a89ea3a70477e1` | BSD-2-Clause | Inspected metadata / bounded README, no code adopted; see integration register. |
| [browser-use/browser-use](https://github.com/browser-use/browser-use/tree/9eee74e3a830a59669f2e5a0cb1212a02389196d) | `9eee74e3a830a59669f2e5a0cb1212a02389196d` | MIT | Inspected metadata / bounded README, no code adopted; see integration register. |
| [actualbudget/actual](https://github.com/actualbudget/actual/tree/44ac1e6ad37c1003260d7cf5f1349c84abbddfd9) | `44ac1e6ad37c1003260d7cf5f1349c84abbddfd9` | LICENSE file not found at expected path; not proven | Inspected metadata / bounded README, no code adopted; see integration register. |
| [infiniflow/ragflow](https://github.com/infiniflow/ragflow/tree/229eb4dcff41d67b3548c4960edbb5e2cf904054) | `229eb4dcff41d67b3548c4960edbb5e2cf904054` | Apache-2.0 | Inspected metadata / bounded README, no code adopted; see integration register. |
| [livekit/agents](https://github.com/livekit/agents/tree/a1e3c415fa81fb5f2dee61e68ea5eca2fa58fe61) | `a1e3c415fa81fb5f2dee61e68ea5eca2fa58fe61` | Apache-2.0 | Inspected metadata / bounded README, no code adopted; see integration register. |
| [livekit/agents-js](https://github.com/livekit/agents-js/tree/c6630a5082d25b1633befe6f7812b37e7b3737aa) | `c6630a5082d25b1633befe6f7812b37e7b3737aa` | Apache-2.0 | Inspected metadata / bounded README, no code adopted; see integration register. |
| [sarvamai/sarvam-ai-sdk](https://github.com/sarvamai/sarvam-ai-sdk/tree/956f54e512c5dcf19c10358e1741af6850a1bf96) | `956f54e512c5dcf19c10358e1741af6850a1bf96` | LICENSE file not found at expected path; not proven | Inspected metadata / bounded README, no code adopted; see integration register. |
| [sarvamai/sarvam-mcp](https://github.com/sarvamai/sarvam-mcp/tree/92eecc82ad34e8f907d4d0904f36586f346b41c2) | `92eecc82ad34e8f907d4d0904f36586f346b41c2` | MIT | Inspected metadata / bounded README, no code adopted; see integration register. |
| [super-productivity/super-productivity](https://github.com/super-productivity/super-productivity/tree/6104ba7bb7abc7e4e5a256ad0e139d5fed6ef0f8) | `6104ba7bb7abc7e4e5a256ad0e139d5fed6ef0f8` | MIT | Inspected metadata / bounded README, no code adopted; see integration register. |
| [Sarabjeet-singh-Grimreaper/VocaTask](https://github.com/Sarabjeet-singh-Grimreaper/VocaTask/tree/17377d02ed976572437557ec2e94ecba2fddf179) | `17377d02ed976572437557ec2e94ecba2fddf179` | LICENSE file not found at expected path; not proven | Inspected metadata / bounded README, no code adopted; see integration register. |
| [wanasit/chrono](https://github.com/wanasit/chrono/tree/59d0b2b3004a26340ef75a27ac73c6c7b9bd8d87) | `59d0b2b3004a26340ef75a27ac73c6c7b9bd8d87` | LICENSE file not found at expected path; not proven | Inspected metadata / bounded README, no code adopted; see integration register. |
| [YellankiKaushik/Vishwas-Khata-Paytm](https://github.com/YellankiKaushik/Vishwas-Khata-Paytm/tree/376a076afff2a3fc61f7a0183338a3a2e40057d3) | `376a076afff2a3fc61f7a0183338a3a2e40057d3` | LICENSE file not found at expected path; not proven | Inspected metadata / bounded README, no code adopted; see integration register. |

FamilyBridge and Tutor Starter are conceptual combinations, not confirmed separate repositories. Optional finance/privacy projects are not imported. No code from these sources is included in the current application.

## Milestone 3 source disposition

No previous competition code imported and no modifications to upstream repositories. New optional adapters independently use documented [Pipecat](https://docs.pipecat.ai/), [LiveKit Agents](https://docs.livekit.io/agents/), [Browser Use](https://docs.browser-use.com/) CLI and existing Actual SDK interfaces. No package download or import verification because npm/PyPI DNS blocked; no confirmed resolved transitive lock/license set. Scope of optional actual SDK use is recorded in `INTEGRATION_REGISTER.md`; preserve original repo pins above. Organizer eligibility/permission and publication license still unconfirmed. FamilyBridge, Tutor Starter and Podcast Generator are independent features rather than integrations.

## Mobile-first continuation (current)

Owner authorized direct reuse, and GitHub connector confirmed the authenticated connection has admin/push access to all four owner repositories and public Aarivv. Re-read pinned Hazlo taskExtractor, Retraza and Reverse frontier implementations, VaaniPlan main.py. Existing Aariv already independently implements capture, execution DAG and scheduling. Hazlo MIT previously verified, other three license files unresolved. Organizer approval for prior competition code not yet confirmed, so no imports, source changes or pushes. Reuse permission and license are separate from event eligibility. Attachment transfer to local workspace failed DNS; do not claim full supplemental plan reading. See evidence/mobile-milestone-verification.md.
