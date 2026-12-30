import fs from 'node:fs/promises';
import path from 'node:path';
import { memoryKey, type MemoryRecord } from './memory.js';

export interface MemoryAuditEvent {
  event: 'memory.created' | 'memory.deleted';
  id: string;
  subject: string;
  reason?: string;
  at: string;
}

interface MemoryStoreState {
  records: Record<string, MemoryRecord>;
  audit: MemoryAuditEvent[];
}

export class MemoryStore {
  filePath: string;
  state: MemoryStoreState;

  constructor(filePath: string) {
    this.filePath = filePath;
    this.state = { records: {}, audit: [] };
  }

  async load(): Promise<this> {
    try {
      this.state = JSON.parse(await fs.readFile(this.filePath, 'utf8')) as MemoryStoreState;
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if (code !== 'ENOENT') throw error;
    }
    return this;
  }

  async persist(): Promise<void> {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });
    const tmp = `${this.filePath}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(this.state, null, 2), { encoding: 'utf8', flag: 'w' });
    await fs.rename(tmp, this.filePath);
  }

  async remember({
    id,
    subject,
    content,
    source = 'user',
    retentionMs = 86400000,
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
  }): Promise<MemoryRecord> {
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
    this.state.records[memoryKey(subject, id)] = record;
    this.state.audit.push({ event: 'memory.created', id, subject, at: new Date(now).toISOString() });
    await this.persist();
    return record;
  }

  async read(id: string, subject: string, now = Date.now()): Promise<MemoryRecord | null> {
    const record = this.state.records[memoryKey(subject, id)];
    if (!record) return null;
    if (Date.parse(record.expires_at) <= now) {
      await this.forget(id, subject, 'retention');
      return null;
    }
    return record;
  }

  async forget(id: string, subject: string, reason = 'user'): Promise<boolean> {
    const record = this.state.records[memoryKey(subject, id)];
    if (!record) return false;
    delete this.state.records[memoryKey(subject, id)];
    this.state.audit.push({ event: 'memory.deleted', id, subject, reason, at: new Date().toISOString() });
    await this.persist();
    return true;
  }

  exportSubject(subject: string) {
    return {
      records: Object.values(this.state.records).filter((record) => record.subject === subject),
      audit: this.state.audit.filter((event) => event.subject === subject)
    };
  }
}
