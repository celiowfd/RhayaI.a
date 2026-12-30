export interface MemoryRecord {
  id: string;
  subject: string;
  content: string;
  source: string;
  created_at: string;
  expires_at: string;
}

const records = new Map<string, MemoryRecord>();

/** Ids are only unique within a subject, so one subject can never overwrite another's record. */
export function memoryKey(subject: string, id: string): string {
  return JSON.stringify([subject, id]);
}

export function remember({
  id,
  subject,
  content,
  source = 'user',
  retentionMs = 24 * 60 * 60 * 1000,
  consent = false,
  now = Date.now()
}: {
  id: string;
  subject: string;
  content: string;
  source?: string;
  retentionMs?: number;
  consent?: boolean;
  now?: number;
}): MemoryRecord {
  if (!consent) throw new Error('memory_consent_required');
  if (!content || content.length > 10000) throw new Error('invalid_memory_content');
  const record: MemoryRecord = {
    id,
    subject,
    content,
    source,
    created_at: new Date(now).toISOString(),
    expires_at: new Date(now + retentionMs).toISOString()
  };
  records.set(memoryKey(subject, id), record);
  return record;
}

export function readMemory(id: string, subject: string, now = Date.now()): MemoryRecord | null {
  const record = records.get(memoryKey(subject, id));
  if (!record) return null;
  if (Date.parse(record.expires_at) <= now) {
    records.delete(memoryKey(subject, id));
    return null;
  }
  return record;
}

export function forgetMemory(id: string, subject: string): boolean {
  const record = records.get(memoryKey(subject, id));
  if (!record) return false;
  records.delete(memoryKey(subject, id));
  return true;
}
