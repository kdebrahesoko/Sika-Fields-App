// One-time asset preparation: originals remain untouched in the source bucket.
import { Storage } from "@google-cloud/storage";
import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { resolve, extname } from "node:path";

const bucketId = "replit-objstore-eced2ead-0df3-423f-a933-e7aa9595a835";
const prefix = "Sikafields photo/";
const root = resolve(import.meta.dirname, "../../..");
const output = resolve(root, "generated-artifacts/gallery");
const storage = new Storage({
  credentials: {
    audience: "replit",
    subject_token_type: "access_token",
    token_url: "http://127.0.0.1:1106/token",
    type: "external_account",
    credential_source: {
      url: "http://127.0.0.1:1106/credential",
      format: { type: "json", subject_token_field_name: "access_token" },
    },
    universe_domain: "googleapis.com",
  },
  projectId: "",
});
const bucket = storage.bucket(bucketId);
await mkdir(output, { recursive: true });
const [objects] = await bucket.getFiles({ prefix });
const photos = objects.filter((f) => /\.(jpe?g|png|webp|heic)$/i.test(f.name));
const manifest = [];
let next = 0;
async function worker() {
  while (next < photos.length) {
    const index = next++;
    const object = photos[index];
    const id = createHash("sha256").update(object.name).digest("hex").slice(0, 16);
    const input = resolve(output, `${id}${extname(object.name)}`);
    await object.download({ destination: input });
    const variants = {};
    for (const [variant, size, quality] of [["thumb", 720, 78], ["full", 1920, 86]]) {
      const file = resolve(output, `${id}-${variant}.webp`);
      execFileSync("magick", [input, "-auto-orient", "-resize", `${size}x${size}>`, "-strip", "-quality", String(quality), file], {
        env: { ...process.env, MAGICK_THREAD_LIMIT: "1" },
        stdio: ["ignore", "pipe", "pipe"],
      });
      const key = `public/sikafields-gallery/${id}-${variant}.webp`;
      await bucket.upload(file, {
        destination: key,
        metadata: { contentType: "image/webp", cacheControl: "public, max-age=31536000, immutable" },
      });
      variants[variant] = key;
    }
    const [width, height] = execFileSync("magick", ["identify", "-format", "%w %h", resolve(output, `${id}-full.webp`)]).toString().split(" ").map(Number);
    manifest.push({ id, source: object.name, width, height, ...variants });
    console.log(`${index + 1}/${photos.length} ${object.name}`);
  }
}
await Promise.all(Array.from({ length: 4 }, worker));
manifest.sort((a, b) => a.source.localeCompare(b.source, "en", { numeric: true }));
await writeFile(resolve(output, "inventory.json"), JSON.stringify({ bucketId, images: manifest }, null, 2));
console.log(`Prepared ${manifest.length} photos.`);
