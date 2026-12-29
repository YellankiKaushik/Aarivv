# Sarvam API contract

The fixed REST adapter is `api/sarvam.mjs` and the hosted wrapper is `cloud/provider.mjs`. The exact source is authoritative for request fields. Current official references: [models](https://docs.sarvam.ai/api/getting-started/models), [V2 chat](https://docs.sarvam.ai/api/token-factory/chat-completions), [Saaras](https://docs.sarvam.ai/api/api-guides-tutorials/models/saaras), [Bulbul](https://docs.sarvam.ai/api-reference/text-to-speech/convert), [text processing](https://docs.sarvam.ai/api/api-guides-tutorials/text-processing/overview), [Document AI](https://docs.sarvam.ai/doc-ai/parse/response-format), [Prism](https://docs.sarvam.ai/api/token-factory/models/sarvam-prism), [Dictate](https://docs.sarvam.ai/api/api-guides-tutorials/dictate/overview), [Voice Agents](https://docs.sarvam.ai/voice-agents/overview), [dubbing](https://docs.sarvam.ai/api-reference/creative-agents-dubbing/create-dub). Prior contract references and rejected inference diagnostics remain in [history](../../archive/SARVAM_INTEGRATION_SPEC_HISTORY.md).

| Operation | Actual contract and validation |
|---|---|
| Reasoning | POST `/v2/chat/completions`, fixed role allowlist, strict JSON schema, reasoning_effort=none for extraction, reject truncation, null content, refusal, tool calls, invalid types/dates/DAG/quotes; task proposals reviewed |
| Speech input | POST `/speech-to-text`, multipart file/model/mode/language_code, `saaras:v4`; bounded mono 16kHz PCM; separate explicit `/speech-to-text/job/v1` batch with owned ID and finite polls |
| Speech output | POST `/text-to-speech`, `bulbul:v3`, shubh/priya, approved reading speeds, validated WAV bytes |
| Translation | POST `/translate`, formal mode, supported source/target, `mayura:v1` or `sarvam-translate:v1`; preserve original, warn changed numerals; `/translate/document/jobs` bounded TXT/PDF with scoped known job |
| Text utilities | POST `/text-lid`, `/transliterate`; reviewed output, no message send |
| Document | POST `/doc-ai/v1/job/parse`, owned status/results; validate admitted 1–5 pages/size, inert ordered page/table extraction and exact quote; cancel stops local polling, not upstream job necessarily |
| Catalog | GET `/v2/models`, bounded response and model allowlist |
| Semantic rank | POST `/v2/embeddings`, `embeddinggemma-2`, bounded selected source and indexed 768-value vector contract; quote must resolve |
| Dictate | POST `/v2/dictate`, `dictate-v1-2026-11-04`, multipart WAV, codemix and clean preset; raw and cleaned output separately editable |
| Prism | POST `/v2/systemone`, `sarvam-prism`, typed choice confidence in [0,1], below 0.7 becomes unclear |
| Realtime / managed / dubbing | Separate scoped contracts and entitlement/worker boundaries described in [services](../../../services/README.md); no general tool execution |

## Authorization and failures

Only the server holds `api-subscription-key`. Fixed HTTPS, typed input and output, explicit request IDs and consent, bounded timeouts, durable reservation, kill switch and no unattended paid retry. Local reservations are request counts, not credits/rupees. Reconcile actual vendor usage independently; a timeout or uncertain job may still consume credits. Never reset limits to pass a test. Cache/public demo does not invoke vendors. Hosted owner-paid membership and global control must independently permit dispatch, and reviewers cannot access these routes. Never log an original note, raw provider response, private key or raw model reasoning.

See [capability matrix](SARVAM_CAPABILITY_MATRIX.md), [owner activation](../../release/OWNER_ACTIVATION.md) and [security](../../security/SECURITY_AND_PRIVACY.md). Genuine short English flagship verification was recorded; no automatic smoke or replay.
