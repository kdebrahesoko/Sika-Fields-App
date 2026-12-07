/**
 * Maintainer-only locale generation. Uses the existing Replit AI integration;
 * visitors use the checked-in dictionary and make no translation API requests.
 */
import fs from "node:fs/promises";
import path from "node:path";
import ts from "typescript";
import { openai } from "@workspace/integrations-openai-ai-server";
import { batchProcess } from "@workspace/integrations-openai-ai-server/batch";

const root = path.resolve(import.meta.dirname, "../..");
const sourceRoot = path.join(root, "artifacts/sikafields/src");
const dictionaryPath = path.join(sourceRoot, "locales/fr.json");
const strings = new Set<string>();
const displayAttributes = new Set(["title", "alt", "placeholder", "aria-label", "label"]);
const ignoredProperties = new Set([
  "className", "class", "id", "slug", "href", "src", "image", "img", "imgSm",
  "gradient", "bg", "color", "border", "position", "pos", "path", "url", "imageUrl",
  "thumbnailUrl", "kind", "type", "icon", "initials", "fontFamily",
]);

function normalize(value: string) {
  return value
    .replace(/&apos;|&#39;/g, "'").replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&").replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/\s+/g, " ").trim();
}

function add(value: string) {
  const text = normalize(value);
  if (/[a-zA-Z]/.test(text) && text.length > 1 && !/^https?:|^\/|^@|\.png$|\.webp$|\.jpe?g$/.test(text)) strings.add(text);
}

async function walk(directory: string): Promise<void> {
  for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      if (["ui", "locales", "localized"].includes(entry.name)) continue;
      await walk(fullPath);
    } else if (/\.(ts|tsx)$/.test(entry.name) && !/\.test\./.test(entry.name) &&
      !/^(Admin|NewPost|PostStudio|SignIn|Revision|Notifications|language|auth|sanity|api-fetch)/.test(entry.name)) {
      const content = await fs.readFile(fullPath, "utf8");
      const source = ts.createSourceFile(fullPath, content, ts.ScriptTarget.Latest, true, entry.name.endsWith("tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
      function visit(node: ts.Node) {
        if (ts.isJsxText(node)) {
          add(node.text);
        } else if (ts.isStringLiteralLike(node)) {
          const parent = node.parent;
          if (ts.isJsxAttribute(parent)) {
            if (displayAttributes.has(parent.name.getText(source))) add(node.text);
          } else if (ts.isPropertyAssignment(parent)) {
            const key = parent.name.getText(source).replace(/['"]/g, "");
            if (!ignoredProperties.has(key)) add(node.text);
          } else if (!ts.isImportDeclaration(parent) &&
            !ts.isExportDeclaration(parent) &&
            !ts.isCallExpression(parent) &&
            !ts.isElementAccessExpression(parent) &&
            !ts.isLiteralTypeNode(parent) &&
            !ts.isTypeAliasDeclaration(parent)) {
            if (ts.isJsxExpression(parent) || ts.isArrayLiteralExpression(parent) || ts.isReturnStatement(parent)) add(node.text);
          } else if (ts.isCallExpression(parent) && parent.expression.getText(source) === "translate") {
            add(node.text);
          }
        }
        ts.forEachChild(node, visit);
      }
      visit(source);
    }
  }
}

await walk(sourceRoot);
// API-owned gallery labels are also rendered by the public frontend.
const gallery = await fs.readFile(path.join(root, "artifacts/api-server/src/data/gallery.ts"), "utf8");
for (const match of gallery.matchAll(/"(?:title|category|description|alt)":\s*("(?:[^"\\]|\\.)*")/g)) add(JSON.parse(match[1]));

const contentOrigin = process.argv.find((arg) => arg.startsWith("--content-origin="))?.slice("--content-origin=".length);
if (contentOrigin) {
  const origin = new URL(contentOrigin);
  const response = await fetch(new URL("/api/content/articles", origin));
  if (!response.ok) throw new Error(`Could not read public articles: HTTP ${response.status}`);
  const articles = await response.json() as Array<{ slug: string }>;
  function collectContent(value: unknown, key = "") {
    if (typeof value === "string" && ["title", "excerpt", "text", "summary", "tags", "items", "category", "description", "alt"].includes(key)) add(value);
    else if (Array.isArray(value)) value.forEach((entry) => collectContent(entry, key));
    else if (value && typeof value === "object") {
      for (const [childKey, child] of Object.entries(value)) collectContent(child, childKey);
    }
  }
  collectContent(articles);
  for (const article of articles) {
    const detail = await fetch(new URL(`/api/content/articles/${encodeURIComponent(article.slug)}`, origin));
    if (!detail.ok) throw new Error(`Could not read public article detail: HTTP ${detail.status}`);
    collectContent(await detail.json());
  }
}

const dictionary = JSON.parse(await fs.readFile(dictionaryPath, "utf8")) as Record<string, string>;
const missing = [...strings].filter((text) => !(text in dictionary));
const batches: string[][] = [];
let batch: string[] = [];
let size = 0;
for (const text of missing) {
  if (batch.length >= 20 || size + text.length > 7000) {
    batches.push(batch);
    batch = [];
    size = 0;
  }
  batch.push(text);
  size += text.length;
}
if (batch.length) batches.push(batch);
console.log(`${strings.size} display strings found; translating ${missing.length} in ${batches.length} batches.`);
if (process.argv.includes("--check")) {
  console.log(`Missing strings: ${missing.length}`);
  process.exit(missing.length ? 1 : 0);
}

await batchProcess(batches, async (texts) => {
  const result = await openai.chat.completions.create({
    model: "gpt-5.4-mini",
    max_completion_tokens: 18000,
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "french_translations",
        strict: true,
        schema: {
          type: "object",
          properties: {
            translations: { type: "array", items: { type: "string" }, minItems: texts.length, maxItems: texts.length },
          },
          required: ["translations"],
          additionalProperties: false,
        },
      },
    },
    messages: [
      { role: "system", content: "You are a professional English-to-French translator for SikaFields, an agroforestry/carbon platform. Return JSON with a single key translations, an array of French translations in exactly the input order. Translate EVERY item, including partial sentence fragments, short labels, articles and photo captions. Retain the meaning and exact figures. Preserve brand names SikaFields, Esoko, Verra, Open Forest Protocol, Ghanaian place names and proper names. Do not add claims of certification, delivered credits, or achievements. Translate natural text only; preserve punctuation and interpolation placeholders. Use fluent, concise French. The translation will be reviewed as a static website locale." },
      { role: "user", content: JSON.stringify(texts) },
    ],
  });
  const parsed = JSON.parse(result.choices[0]?.message.content ?? "{}") as { translations?: unknown[] };
  if (!Array.isArray(parsed.translations) || parsed.translations.length !== texts.length || parsed.translations.some((text) => typeof text !== "string" || !text.trim())) {
    throw new Error("Translation response did not match the input strings.");
  }
  texts.forEach((text, index) => { dictionary[text] = parsed.translations![index] as string; });
  // Persist each completed batch, so reruns resume without retranslating.
  await fs.writeFile(dictionaryPath, `${JSON.stringify(dictionary, null, 2)}\n`);
  return texts.length;
}, { concurrency: 3, retries: 3, onProgress: (done, total) => console.log(`Translated batch ${done}/${total}`) });
console.log(`French dictionary now contains ${Object.keys(dictionary).length} strings.`);
