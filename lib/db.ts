import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';

type GlobalWithDb = typeof globalThis & {
  __portfolioDb?: Database.Database;
};

function resolveDbPath(): string {
  const fromEnv = process.env.DATABASE_PATH?.trim();
  const file = fromEnv && fromEnv.length > 0 ? fromEnv : path.join(process.cwd(), 'data', 'portfolio.db');
  return path.resolve(file);
}

function migrate(conn: Database.Database): void {
  conn.exec(`
    CREATE TABLE IF NOT EXISTS profile (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      name TEXT NOT NULL DEFAULT '',
      role TEXT NOT NULL DEFAULT '',
      tagline TEXT NOT NULL DEFAULT '',
      bio TEXT NOT NULL DEFAULT '',
      location TEXT NOT NULL DEFAULT '',
      email TEXT NOT NULL DEFAULT '',
      whatsapp TEXT NOT NULL DEFAULT '',
      instagram TEXT NOT NULL DEFAULT '',
      behance TEXT NOT NULL DEFAULT '',
      dribbble TEXT NOT NULL DEFAULT '',
      github TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS works (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT '',
      year TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      link TEXT,
      image_url TEXT,
      is_sample INTEGER NOT NULL DEFAULT 0,
      sort INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS skills (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      level INTEGER NOT NULL DEFAULT 60,
      category TEXT NOT NULL DEFAULT '',
      is_sample INTEGER NOT NULL DEFAULT 0,
      sort INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      subject TEXT NOT NULL DEFAULT '',
      body TEXT NOT NULL,
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_works_sort ON works(sort, id);
    CREATE INDEX IF NOT EXISTS idx_skills_sort ON skills(sort, id);
    CREATE INDEX IF NOT EXISTS idx_messages_created ON messages(created_at DESC);
  `);
}

function seed(conn: Database.Database): void {
  const now = new Date().toISOString();

  const profileRow = conn.prepare('SELECT id FROM profile WHERE id = 1').get();
  if (!profileRow) {
    conn
      .prepare(
        `INSERT INTO profile (id, name, role, tagline, bio, location, email, whatsapp, instagram, behance, dribbble, github, updated_at)
         VALUES (1, ?, ?, ?, ?, '', '', '', '', '', '', '', ?)`
      )
      .run(
        'Akmal Rifat Abqori',
        'Desainer & Kreator',
        'Desain yang jelas, dikerjakan rapi dari konsep sampai detail terakhir.',
        'Tulis cerita singkat tentang dirimu di panel admin: fokus kerja, cara kamu bekerja, dan jenis proyek yang kamu ambil.',
        now
      );
  }

  const workCount = conn.prepare('SELECT COUNT(*) AS n FROM works').get() as { n: number };
  if (workCount.n === 0) {
    const insertWork = conn.prepare(
      `INSERT INTO works (title, category, year, description, link, image_url, is_sample, sort, created_at)
       VALUES (?, ?, ?, ?, NULL, NULL, 1, ?, ?)`
    );
    insertWork.run(
      'Contoh Proyek Identitas Visual',
      'Branding',
      '2026',
      'Ganti entri ini dengan karya asli: masalah yang dihadapi klien, pendekatan yang kamu pakai, dan hasil akhirnya.',
      1,
      now
    );
    insertWork.run(
      'Contoh Proyek Poster & Kampanye',
      'Desain Grafis',
      '2026',
      'Ganti entri ini dengan karya asli. Tambahkan tautan ke studi kasus atau unggahan karyamu.',
      2,
      now
    );
    insertWork.run(
      'Contoh Proyek Konten Digital',
      'Konten',
      '2025',
      'Ganti entri ini dengan karya asli. Sebutkan peranmu dan alat yang kamu pakai.',
      3,
      now
    );
  }

  const skillCount = conn.prepare('SELECT COUNT(*) AS n FROM skills').get() as { n: number };
  if (skillCount.n === 0) {
    const insertSkill = conn.prepare(
      'INSERT INTO skills (name, level, category, is_sample, sort) VALUES (?, ?, ?, 1, ?)'
    );
    insertSkill.run('Identitas Visual', 80, 'Desain', 1);
    insertSkill.run('Tipografi', 75, 'Desain', 2);
    insertSkill.run('Ilustrasi', 65, 'Visual', 3);
    insertSkill.run('Arah Seni', 70, 'Konsep', 4);
  }
}

export function getDb(): Database.Database {
  const g = globalThis as GlobalWithDb;
  if (g.__portfolioDb) return g.__portfolioDb;

  const file = resolveDbPath();
  fs.mkdirSync(path.dirname(file), { recursive: true });

  const conn = new Database(file);
  conn.pragma('journal_mode = WAL');
  migrate(conn);
  seed(conn);

  g.__portfolioDb = conn;
  return conn;
}
