# Third-party notices and source provenance

Aariv's core is a dependency-free Node/browser implementation. No project-wide redistribution license has been selected by the owner. Public repository visibility is not a redistribution grant, and vendor APIs/SDKs remain subject to their terms and account entitlement.

## Actual selectively adapted source

- **Hazlo-OpenSource** — selected task capture/error handling and review-related adaptations; MIT text retained in [licenses/Hazlo-MIT.txt](licenses/Hazlo-MIT.txt).
- **Retraza-Kaaush**, **Reverse-Engg-VibeSprint**, **VaaniPlan** — selected dependency frontier/goal progress/timetable extraction owner-authored source adaptations. The inspected trees exposed no separate top-level license; owner permission is limited to owner-authored material, not inferred third-party rights.
- **Official Sarvam AI Cookbook** — selected WAV assembly, preset voices and reviewed dialogue source ports in `src/podcast-audio.mjs` and provider logic. [Apache 2.0 license](licenses/Sarvam-Cookbook-Apache-2.0.txt). No wholesale background job/storage pipeline imported.
- **LiveKit browser SDK** — official livekit-client 2.26.3 self-hosted UMD bundle, exact SHA-256 manifest checked by Vercel build. [Apache 2.0 license](public/vendor/livekit-LICENSE.txt), [manifest](public/vendor/livekit-manifest.json). Separately installed optional Python SDK is not redistributed by the base app.

[Exact repositories, commits, blob pins, adapted paths, tests and exclusions](docs/SOURCE_REUSE.md) and [repository audit](docs/development/REPOSITORY_AUDIT.md) are authoritative for provenance.

## Optional runtime references

Independent adapters target Pipecat, LiveKit Agents, Browser-Use, Actual Budget, optional PDFium/Pillow and trusted LibreOffice conversion, and Sarvam managed SDK access. Optional environments and their native packages are not committed as base dependencies; verify exact resolved licenses/security and redistribution before distribution. FamilyBridge/Tutor Starter are not identified upstream integrations. No model weights, unrelated upstream assets or protected credentials redistributed.

Owner-authorized selective reuse and organizer communication are owner-reported; confirm organizer eligibility and any license/NOTICE/Acknowledgement obligations before wider distribution. Acknowledgements do not imply endorsement. [Historical notice narrative](docs/archive/THIRD_PARTY_NOTICES_HISTORY.md).
