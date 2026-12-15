import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY,
);

const BUCKET = process.env.BUCKET;

async function uploadFile(file, storageKey) {
  return supabase.storage.from(BUCKET).upload(storageKey, file.buffer, {
    contentType: file.mimetype,
  });
}
async function removeFiles(storageKeys) {
  return supabase.storage.from(BUCKET).remove(storageKeys);
}
async function getDownloadLink({ storageKey, filename, ttl = 60 }) {
  // Nested destructured assignment. Didn't know you could do that!
  const {
    data: { signedUrl },
  } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(storageKey, ttl, { download: filename });

  return signedUrl;
}

// ===== Exports =====

export default {
  uploadFile,
  removeFiles,
  getDownloadLink,
};
