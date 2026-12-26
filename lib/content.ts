import { getDb } from './db';
import type { Message, Profile, Skill, Work } from './types';

export function getProfile(): Profile {
  const row = getDb().prepare('SELECT * FROM profile WHERE id = 1').get() as Profile | undefined;
  if (row) return row;
  return {
    name: 'Akmal Rifat Abqori',
    role: 'Desainer & Kreator',
    tagline: '',
    bio: '',
    location: '',
    email: '',
    whatsapp: '',
    instagram: '',
    behance: '',
    dribbble: '',
    github: '',
    updated_at: new Date().toISOString(),
  };
}

export function getWorks(): Work[] {
  return getDb().prepare('SELECT * FROM works ORDER BY sort ASC, id ASC').all() as Work[];
}

export function getSkills(): Skill[] {
  return getDb().prepare('SELECT * FROM skills ORDER BY sort ASC, id ASC').all() as Skill[];
}

export function getMessages(): Message[] {
  return getDb().prepare('SELECT * FROM messages ORDER BY created_at DESC, id DESC').all() as Message[];
}

export function countUnreadMessages(): number {
  const row = getDb().prepare('SELECT COUNT(*) AS n FROM messages WHERE is_read = 0').get() as { n: number };
  return row.n;
}

export type NewMessage = {
  name: string;
  email: string;
  subject: string;
  body: string;
};

export function createMessage(input: NewMessage): number {
  const result = getDb()
    .prepare('INSERT INTO messages (name, email, subject, body, is_read, created_at) VALUES (?, ?, ?, ?, 0, ?)')
    .run(input.name, input.email, input.subject, input.body, new Date().toISOString());
  return Number(result.lastInsertRowid);
}

export function validateMessage(input: unknown):
  | { ok: true; value: NewMessage }
  | { ok: false; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  const raw = (input ?? {}) as Record<string, unknown>;
  const name = typeof raw.name === 'string' ? raw.name.trim() : '';
  const email = typeof raw.email === 'string' ? raw.email.trim() : '';
  const subject = typeof raw.subject === 'string' ? raw.subject.trim() : '';
  const body = typeof raw.body === 'string' ? raw.body.trim() : '';

  if (name.length < 2) errors.name = 'Nama minimal 2 karakter.';
  if (name.length > 80) errors.name = 'Nama maksimal 80 karakter.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = 'Alamat email belum valid.';
  if (email.length > 120) errors.email = 'Email maksimal 120 karakter.';
  if (subject.length > 120) errors.subject = 'Subjek maksimal 120 karakter.';
  if (body.length < 10) errors.body = 'Pesan minimal 10 karakter.';
  if (body.length > 4000) errors.body = 'Pesan maksimal 4000 karakter.';

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, value: { name, email, subject, body } };
}
