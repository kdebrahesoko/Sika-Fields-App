---
name: Finding App Storage collections
description: Avoid mistaking an empty default bucket for missing user-supplied photo collections.
---
An App Storage setup operation can create a new empty default bucket while the user's uploaded collection exists in a different bucket. Inspect the bucket the user identifies rather than assuming the default holds every upload.

**Why:** A SikaFields photo collection was accessible in a user-supplied bucket even though the newly configured default contained only an empty public folder. Asking for re-uploads was unnecessary.

**How to apply:** When a named folder is absent, ask for its bucket ID and inspect that bucket before requesting the files again. Preserve originals when creating optimized derivatives or replacing gallery entries.
