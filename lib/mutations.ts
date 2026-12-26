import { getDb } from './db';
import type { Profile, Skill, Work } from './types';

export type ProfileInput = Omit<Profile, 'updated_at'>;
export type WorkInput = {
  title: string;
  category: string;
  year: string;
  description: string;
  link: string | null;
  image_url: string | null;
  sort: number;
};
export type SkillInput = {
  name: string;
  level: number;
  category: string;
  sort: number;
};

function text(value: unknown, max: number): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

function optionalUrl(value: unknown): string | null {
  const raw = text(value, 500);
  if (!raw) return null;
  if (!/^https?:\/\/\S+$/i.test(raw)) return null;
  return raw;
}

export function saveProfile(input: unknown): Profile {
  const raw = (input ?? {}) as Record<string, unknown>;
  const current = getDb().prepare('SELECT * FROM profile WHERE id = 1').get() as Profile | undefined;
  const name = text(raw.name, 120) || 'Akmal Rifat Abqori';
  const now = new Date().toISOString();

  getDb()
    .prepare(
      `INSERT INTO profile (id, name, role, tagline, bio, location, email, whatsapp, instagram, behance, dribbble, github, updated_at)
       VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         name = excluded.name,
         role = excluded.role,
         tagline = excluded.tagline,
         bio = excluded.bio,
         location = excluded.location,
         email = excluded.email,
         whatsapp = excluded.whatsapp,
         instagram = excluded.instagram,
         behance = excluded.behance,
         dribbble = excluded.dribbble,
         github = excluded.github,
         updated_at = excluded.updated_at`
    )
    .run(
      name,
      text(raw.role, 120),
      text(raw.tagline, 240),
      text(raw.bio, 2000),
      text(raw.location, 120),
      text(raw.email, 160),
      text(raw.whatsapp, 40),
      text(raw.instagram, 160),
      text(raw.behance, 160),
      text(raw.dribbble, 160),
      text(raw.github, 160),
      now
    );

  return (current ? { ...current, name } : (getDb().prepare('SELECT * FROM profile WHERE id = 1').get() as Profile));
}

export function saveWork(id: number | null, input: unknown): Work[] {
  const raw = (input ?? {}) as Record<string, unknown>;
  const title = text(raw.title, 140);
  if (title.length < 2) throw new Error('Judul karya minimal 2 karakter.');

  const payload: WorkInput = {
    title,
    category: text(raw.category, 80),
    year: text(raw.year, 12),
    description: text(raw.description, 1200),
    link: optionalUrl(raw.link),
    image_url: optionalUrl(raw.image_url),
    sort: Number.isFinite(Number(raw.sort)) ? Math.trunc(Number(raw.sort)) : 0,
  };

  if (id) {
    getDb()
      .prepare(
        `UPDATE works
         SET title = ?, category = ?, year = ?, description = ?, link = ?, image_url = ?, is_sample = 0, sort = ?
         WHERE id = ?`
      )
      .run(payload.title, payload.category, payload.year, payload.description, payload.link, payload.image_url, payload.sort, id);
  } else {
    getDb()
      .prepare(
        `INSERT INTO works (title, category, year, description, link, image_url, is_sample, sort, created_at)
         VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?)`
      )
      .run(
        payload.title,
        payload.category,
        payload.year,
        payload.description,
        payload.link,
        payload.image_url,
        payload.sort,
        new Date().toISOString()
      );
  }

  return getDb().prepare('SELECT * FROM works ORDER BY sort ASC, id ASC').all() as Work[];
}

export function deleteWork(id: number): Work[] {
  getDb().prepare('DELETE FROM works WHERE id = ?').run(id);
  return getDb().prepare('SELECT * FROM works ORDER BY sort ASC, id ASC').all() as Work[];
}

export function saveSkill(id: number | null, input: unknown): Skill[] {
  const raw = (input ?? {}) as Record<string, unknown>;
  const name = text(raw.name, 80);
  if (name.length < 2) throw new Error('Nama keahlian minimal 2 karakter.');

  const levelRaw = Number(raw.level);
  const level = Number.isFinite(levelRaw) ? Math.min(100, Math.max(0, Math.round(levelRaw))) : 50;
  const category = text(raw.category, 60);
  const sort = Number.isFinite(Number(raw.sort)) ? Math.trunc(Number(raw.sort)) : 0;

  if (id) {
    getDb()
      .prepare('UPDATE skills SET name = ?, level = ?, category = ?, is_sample = 0, sort = ? WHERE id = ?')
      .run(name, level, category, sort, id);
  } else {
    getDb()
      .prepare('INSERT INTO skills (name, level, category, is_sample, sort) VALUES (?, ?, ?, 0, ?)')
      .run(name, level, category, sort);
  }

  return getDb().prepare('SELECT * FROM skills ORDER BY sort ASC, id ASC').all() as Skill[];
}

export function deleteSkill(id: number): Skill[] {
  getDb().prepare('DELETE FROM skills WHERE id = ?').run(id);
  return getDb().prepare('SELECT * FROM skills ORDER BY sort ASC, id ASC').all() as Skill[];
}

export function setMessageRead(id: number, isRead: boolean): void {
  getDb().prepare('UPDATE messages SET is_read = ? WHERE id = ?').run(isRead ? 1 : 0, id);
}

export function deleteMessage(id: number): void {
  getDb().prepare('DELETE FROM messages WHERE id = ?').run(id);
}
