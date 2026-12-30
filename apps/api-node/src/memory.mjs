const records = new Map();

export function remember({ id, subject, content, source = 'user', retentionMs = 24 * 60 * 60 * 1000, consent = false, now = Date.now() }) {
  if (!consent) throw new Error('memory_consent_required');
  if (!content || content.length > 10000) throw new Error('invalid_memory_content');
  const record = { id, subject, content, source, created_at: new Date(now).toISOString(), expires_at: new Date(now + retentionMs).toISOString() };
  records.set(id, record);
  return record;
}

export function readMemory(id, subject, now = Date.now()) {
  const record = records.get(id);
  if (!record || record.subject !== subject) return null;
  if (Date.parse(record.expires_at) <= now) { records.delete(id); return null; }
  return record;
}

export function forgetMemory(id, subject) {
  const record = records.get(id);
  if (!record || record.subject !== subject) return false;
  records.delete(id);
  return true;
}
