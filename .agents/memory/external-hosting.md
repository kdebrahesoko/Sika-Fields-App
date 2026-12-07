---
name: External hosting boundaries
description: Distinguish the external SikaFields Docker host from the Replit-hosted application when diagnosing production behavior.
---

The project also runs outside Replit at `https://dev.sikafields.net`. A successful request to the Replit published app does not establish that this external deployment works.

**Why:** Gallery metadata and every image worked on Replit while the external host returned image 502s because its runtime could not use Replit's storage sidecar. The hostname in the user's network screenshot identified the actual failing deployment.

**How to apply:** Reproduce failures on the user's exact host. Keep Replit-managed storage credentials unchanged; external containers must serve downloaded gallery assets or use an independently authorized storage service. Never assume a Replit-hosted check validates external infrastructure.
