import fs from 'node:fs/promises';
import path from 'node:path';

export class MemoryStore {
  constructor(filePath) { this.filePath = filePath; this.state = { records: {}, audit: [] }; }

  async load() {
    try { this.state = JSON.parse(await fs.readFile(this.filePath, 'utf8')); }
    catch (error) { if (error.code !== 'ENOENT') throw error; }
    return this;
  }

  async persist() {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });
    const tmp = `${this.filePath}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(this.state, null, 2), { encoding: 'utf8', flag: 'w' });
    await fs.rename(tmp, this.filePath);
  }

  async remember({ id, subject, content, source = 'user', retentionMs = 86400000, consent = false, now = Date.now() }) {
    if (!consent) throw new Error('memory_consent_required');
    if (!content || content.length > 10000) throw new Error('invalid_memory_content');
    const record = { id, subject, content, source, created_at: new Date(now).toISOString(), expires_at: new Date(now + retentionMs).toISOString() };
    this.state.records[id] = record;
    this.state.audit.push({ event: 'memory.created', id, subject, at: new Date(now).toISOString() });
    await this.persist();
    return record;
  }

  async read(id, subject, now = Date.now()) {
    const record = this.state.records[id];
    if (!record || record.subject !== subject) return null;
    if (Date.parse(record.expires_at) <= now) { await this.forget(id, subject, 'retention'); return null; }
    return record;
  }

  async forget(id, subject, reason = 'user') {
    const record = this.state.records[id];
    if (!record || record.subject !== subject) return false;
    delete this.state.records[id];
    this.state.audit.push({ event: 'memory.deleted', id, subject, reason, at: new Date().toISOString() });
    await this.persist();
    return true;
  }

  exportSubject(subject) {
    return { records: Object.values(this.state.records).filter((record) => record.subject === subject), audit: this.state.audit.filter((event) => event.subject === subject) };
  }
}
