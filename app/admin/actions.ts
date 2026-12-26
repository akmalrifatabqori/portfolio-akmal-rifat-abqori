'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { SESSION_COOKIE, checkPassword, createSessionToken, isAdmin, sessionCookieOptions } from '@/lib/auth';
import { getDb } from '@/lib/db';

export async function loginAction(formData: FormData): Promise<void> {
  const password = String(formData.get('password') ?? '');
  if (!checkPassword(password)) {
    redirect('/admin?error=1');
  }
  const store = await cookies();
  store.set(SESSION_COOKIE, createSessionToken(), sessionCookieOptions);
  redirect('/admin');
}

export async function logoutAction(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  redirect('/admin');
}

async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect('/admin');
}

export async function markReadAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get('id'));
  if (Number.isInteger(id) && id > 0) {
    getDb().prepare('UPDATE messages SET is_read = 1 WHERE id = ?').run(id);
  }
  revalidatePath('/admin');
}

export async function deleteMessageAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get('id'));
  if (Number.isInteger(id) && id > 0) {
    getDb().prepare('DELETE FROM messages WHERE id = ?').run(id);
  }
  revalidatePath('/admin');
}

export async function addWorkAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const title = String(formData.get('title') ?? '').trim();
  if (!title) redirect('/admin?tab=karya&error=judul');
  const category = String(formData.get('category') ?? '').trim();
  const year = String(formData.get('year') ?? '').trim();
  const description = String(formData.get('description') ?? '').trim();
  const link = String(formData.get('link') ?? '').trim() || null;
  const imageUrl = String(formData.get('image_url') ?? '').trim() || null;
  const maxSort = getDb().prepare('SELECT COALESCE(MAX(sort), 0) AS m FROM works').get() as { m: number };

  getDb()
    .prepare(
      'INSERT INTO works (title, category, year, description, link, image_url, is_sample, sort, created_at) VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?)',
    )
    .run(title, category, year, description, link, imageUrl, maxSort.m + 1, new Date().toISOString());

  revalidatePath('/admin');
  revalidatePath('/');
}

export async function deleteWorkAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get('id'));
  if (Number.isInteger(id) && id > 0) {
    getDb().prepare('DELETE FROM works WHERE id = ?').run(id);
  }
  revalidatePath('/admin');
  revalidatePath('/');
}

export async function addSkillAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const name = String(formData.get('name') ?? '').trim();
  if (!name) redirect('/admin?tab=keahlian&error=nama');
  const category = String(formData.get('category') ?? '').trim();
  const levelRaw = Number(formData.get('level'));
  const level = Number.isFinite(levelRaw) ? Math.max(0, Math.min(100, Math.round(levelRaw))) : 60;
  const maxSort = getDb().prepare('SELECT COALESCE(MAX(sort), 0) AS m FROM skills').get() as { m: number };

  getDb()
    .prepare('INSERT INTO skills (name, level, category, is_sample, sort) VALUES (?, ?, ?, 0, ?)')
    .run(name, level, category, maxSort.m + 1);

  revalidatePath('/admin');
  revalidatePath('/');
}

export async function deleteSkillAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get('id'));
  if (Number.isInteger(id) && id > 0) {
    getDb().prepare('DELETE FROM skills WHERE id = ?').run(id);
  }
  revalidatePath('/admin');
  revalidatePath('/');
}

export async function updateProfileAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const fields = ['name', 'role', 'tagline', 'bio', 'location', 'email', 'whatsapp', 'instagram', 'behance', 'dribbble', 'github'] as const;
  const values = fields.map((f) => String(formData.get(f) ?? '').trim());

  getDb()
    .prepare(
      `UPDATE profile SET name = ?, role = ?, tagline = ?, bio = ?, location = ?, email = ?, whatsapp = ?, instagram = ?, behance = ?, dribbble = ?, github = ?, updated_at = ? WHERE id = 1`,
    )
    .run(...values, new Date().toISOString());

  revalidatePath('/admin');
  revalidatePath('/');
}
