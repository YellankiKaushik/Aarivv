# Third-party notices and source provenance

> Historical notice from prior published baseline; [current notices](../../THIRD_PARTY_NOTICES.md) and [source reuse](../SOURCE_REUSE.md) supersede its status statements.

## Current execution phase — owner-authorized source ports

The latest owner direction supersedes the historical fresh-only statements below. Selected source from the four owner repositories is actually reused/adapted in Aariv's runtime. See [source reuse and pinned blob attribution](../../docs/SOURCE_REUSE.md) for exact commits, paths, targets, tests and exclusions. Hazlo-OpenSource MIT terms are preserved in [licenses/Hazlo-MIT.txt](../../licenses/Hazlo-MIT.txt). Apache-licensed official Sarvam Podcast Generator WAV assembly was adapted, with changes marked in `src/podcast-audio.mjs`; [full Apache license](../../licenses/Sarvam-Cookbook-Apache-2.0.txt). No external package/asset tree was imported. The other selected repositories did not expose a separate top-level license in the inspected trees; owner permission covers owner-authored material, not implied third-party redistribution. No publication license selected for Aariv.

## Historical notices (before source reuse authorization)

No third-party package dependencies, assets, or prior repository files are imported in the current implementation. The browser uses platform APIs and Node 24 standard library. The code was independently authored for Aariv. Prior-project and external repository references are documented in `docs/development/REPOSITORY_AUDIT.md`; they are not claimed as integrated dependencies. Owner has not granted a specific publication license yet. Do not assume a license for distribution; owner must select one before publishing. Sarvam APIs are subject to their service terms and entitlement; no model weights or protected assets redistributed.

## Milestone 3 optional runtime integrations

Base lockfile remains dependency-free. Independently written optional adapters target Pipecat, LiveKit Agents, Browser Use and Actual Budget official SDKs via isolated install scripts; these packages are not installed or copied in this workspace. Do not distribute until resolved exact versions, licenses, transitive notices and security are verified. Pipecat and LiveKit official SDK docs, Browser Use CLI docs and original pinned repository sources are references, not copied implementation. FamilyBridge, Tutor Starter and Podcast Generator remain independently implemented local functionality, not imported services. Managed Sarvam product access and model usage are subject to authorization and terms. No prior competition repo reuse approved, no publication license or remote release.

## Final infrastructure closure

New source is independently written against the Pipecat SmallWebRTC request-handler/transport SDK interface and documented Sarvam streaming contract; no Pipecat code was copied. Optional declared runtime packages are pipecat-ai[sarvam,runner,webrtc], fastapi, uvicorn, sarvamai and python-dotenv. Trusted local document conversion uses optional pypdfium2 (PDFium), Pillow and an explicitly selected LibreOffice executable. Pillow was available for actual TIFF rendering tests; PDFium package download and actual Pipecat/LibreOffice execution were unavailable. No package, wheel, native binary or Office asset is committed. Review resolved dependency licenses, exact versions and security advisories on the intended host before distribution. References: https://github.com/pipecat-ai/pipecat/blob/main/pyproject.toml and https://pypi.org/project/pypdfium2/ . Existing source-port attribution is unchanged.

### Optional LiveKit browser SDK
The embedded LiveKit transport uses the official livekit-client package, pinned to 2.26.3, Apache-2.0, https://www.npmjs.com/package/livekit-client. The installer will preserve the upstream license and SHA-256 manifest with the self-hosted browser bundle. The actual browser bundle and accompanying Apache-2.0 license are now included in public/vendor, with pinned version and SHA-256 manifest validated by the Vercel build. Aariv’s integration code itself is independently authored. LiveKit service authentication remains disabled after the actual HTTP 401. The optional Python LiveKit SDK is installed separately; its runtime/license inventory must be captured before public release.
