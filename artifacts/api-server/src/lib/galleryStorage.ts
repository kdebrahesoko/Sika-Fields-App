import { Storage } from "@google-cloud/storage";

// Use Replit's sidecar credentials; never expose signed URLs or credentials.
export const galleryStorage = new Storage({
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

export const GALLERY_BUCKET_ID = "replit-objstore-eced2ead-0df3-423f-a933-e7aa9595a835";
