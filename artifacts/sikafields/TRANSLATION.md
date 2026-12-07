# English and French

The public website has an English/French language selector on desktop and mobile. The selection is saved in browser storage and is kept during navigation. A shareable preview can request `?lang=fr` or `?lang=en`.

French copy is shipped in `src/locales/fr.json`. Visitors do not call a translation service, so switching language has no AI API cost and works locally. The JSX display adapter translates rendered text and accessible labels before React creates DOM nodes. Identifiers, routes, category filter values, authored source documents and form values are not rewritten. Admin and authentication screens are intentionally not translated.

When the selected language changes, public page components remount so all display strings update together. Unsaved public form fields reset; chat history is retained separately. Chat messages themselves are never passed through the static dictionary: the API receives the language and asks Sika to answer in that language.

## Updating translations

Update entries in `src/locales/fr.json` directly to review or refine the French wording.

There is also a maintainer-only generation script. It uses GPT-5.4 mini through the existing OpenAI integration and incurs AI usage when run. It reads public source copy, the gallery manifest and, optionally, the current public CMS articles. It adds only missing dictionary entries and preserves reviewed entries.

From the repository root:

```sh
# Check source-copy coverage without making translation API calls.
pnpm --filter @workspace/scripts exec tsx src/generate-french.ts --check

# Add new source-copy translations.
pnpm --filter @workspace/scripts exec tsx src/generate-french.ts

# Also include currently published articles from a running site.
pnpm --filter @workspace/scripts exec tsx src/generate-french.ts --content-origin=https://your-site-origin
```

Run generation with an authorized AI integration environment. Local website use does not require running the script.

New or edited CMS copy is not automatically translated when published. Regenerate/review the locale and rebuild the site after publishing changed content; until then unknown text stays in its source language. Names, figures and certification statements must retain their original meaning. Do not turn a proposed verification pathway into a claim of granted certification.

## Verification

```sh
pnpm --filter @workspace/sikafields test
pnpm run typecheck
```

Tests cover language persistence, safe display translation, multilingual search, and streamed chat parsing including French characters, network chunk boundaries, interruptions and error events.
