import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY,
);

const BUCKET = process.env.BUCKET;

async function uploadFile(file, storage_key) {
  return supabase.storage.from(BUCKET).upload(storage_key, file.buffer, {
    contentType: file.mimetype,
  });
}
async function removeFiles(storageKeys) {
  return supabase.storage.from(BUCKET).remove(storageKeys);
}

// ===== Exports =====

export default {
  uploadFile,
  removeFiles,
};
