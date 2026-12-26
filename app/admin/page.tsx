import Link from 'next/link';
import { isAdmin, isAdminConfigured } from '@/lib/auth';
import { countUnreadMessages, getMessages, getProfile, getSkills, getWorks } from '@/lib/content';
import {
  addSkillAction,
  addWorkAction,
  deleteMessageAction,
  deleteSkillAction,
  deleteWorkAction,
  loginAction,
  logoutAction,
  markReadAction,
  updateProfileAction,
} from './actions';

export const dynamic = 'force-dynamic';

type SearchParams = Promise<{ error?: string; tab?: string }>;

export default async function AdminPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const configured = isAdminConfigured();

  if (!configured) {
    return (
      <main className="admin-shell">
        <div className="container admin-box">
          <h1 className="admin-title">Panel admin belum aktif</h1>
          <p>
            Isi variabel lingkungan <code>ADMIN_PASSWORD</code> (lihat <code>.env.example</code>) lalu jalankan ulang
            server. Setelah itu halaman ini menampilkan formulir masuk.
          </p>
          <p>
            <Link href="/">Kembali ke portofolio</Link>
          </p>
        </div>
      </main>
    );
  }

  if (!(await isAdmin())) {
    return (
      <main className="admin-shell">
        <div className="container admin-box">
          <h1 className="admin-title">Masuk admin</h1>
          {params.error && (
            <p className="form-status err" role="alert">
              Password salah. Coba lagi.
            </p>
          )}
          <form action={loginAction} className="form-grid admin-login">
            <div className="field">
              <label htmlFor="admin-password">Password</label>
              <input id="admin-password" name="password" type="password" autoComplete="current-password" required />
            </div>
            <div>
              <button className="btn" type="submit">
                Masuk
              </button>
            </div>
          </form>
          <p>
            <Link href="/">Kembali ke portofolio</Link>
          </p>
        </div>
      </main>
    );
  }

  const profile = getProfile();
  const works = getWorks();
  const skills = getSkills();
  const messages = getMessages();
  const unread = countUnreadMessages();
  const tab = params.tab ?? 'pesan';

  return (
    <main className="admin-shell">
      <div className="container">
        <div className="admin-top">
          <h1 className="admin-title">Panel admin</h1>
          <div className="admin-top-actions">
            <Link href="/">Lihat situs</Link>
            <form action={logoutAction}>
              <button className="btn btn-quiet" type="submit">
                Keluar
              </button>
            </form>
          </div>
        </div>

        <nav className="admin-tabs" aria-label="Bagian panel admin">
          <Link className={tab === 'pesan' ? 'tab active' : 'tab'} href="/admin?tab=pesan">
            Pesan {unread > 0 ? `(${unread} baru)` : ''}
          </Link>
          <Link className={tab === 'karya' ? 'tab active' : 'tab'} href="/admin?tab=karya">
            Karya ({works.length})
          </Link>
          <Link className={tab === 'keahlian' ? 'tab active' : 'tab'} href="/admin?tab=keahlian">
            Keahlian ({skills.length})
          </Link>
          <Link className={tab === 'profil' ? 'tab active' : 'tab'} href="/admin?tab=profil">
            Profil
          </Link>
        </nav>

        {tab === 'pesan' && (
          <section aria-label="Pesan masuk">
            {messages.length === 0 ? (
              <p className="empty-note">Belum ada pesan dari formulir kontak.</p>
            ) : (
              <ul className="admin-list">
                {messages.map((m) => (
                  <li key={m.id} className={m.is_read === 0 ? 'admin-item unread' : 'admin-item'}>
                    <div className="admin-item-head">
                      <strong>{m.subject || '(tanpa subjek)'}</strong>
                      <span>{new Date(m.created_at).toLocaleString('id-ID')}</span>
                    </div>
                    <p className="admin-meta">
                      {m.name} · <a href={`mailto:${m.email}`}>{m.email}</a>
                    </p>
                    <p className="admin-body">{m.body}</p>
                    <div className="admin-item-actions">
                      {m.is_read === 0 && (
                        <form action={markReadAction}>
                          <input type="hidden" name="id" value={m.id} />
                          <button className="btn btn-quiet" type="submit">
                            Tandai sudah dibaca
                          </button>
                        </form>
                      )}
                      <form action={deleteMessageAction}>
                        <input type="hidden" name="id" value={m.id} />
                        <button className="btn btn-quiet btn-danger" type="submit">
                          Hapus
                        </button>
                      </form>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {tab === 'karya' && (
          <section aria-label="Kelola karya">
            {params.error === 'judul' && (
              <p className="form-status err" role="alert">
                Judul karya wajib diisi.
              </p>
            )}
            <form action={addWorkAction} className="form-grid admin-form">
              <div className="field-row">
                <div className="field">
                  <label htmlFor="work-title">Judul</label>
                  <input id="work-title" name="title" type="text" required />
                </div>
                <div className="field">
                  <label htmlFor="work-category">Kategori</label>
                  <input id="work-category" name="category" type="text" placeholder="Branding, Ilustrasi, Web" />
                </div>
                <div className="field">
                  <label htmlFor="work-year">Tahun</label>
                  <input id="work-year" name="year" type="text" placeholder="2025" />
                </div>
              </div>
              <div className="field">
                <label htmlFor="work-desc">Deskripsi</label>
                <textarea id="work-desc" name="description" />
              </div>
              <div className="field-row">
                <div className="field">
                  <label htmlFor="work-link">Tautan (opsional)</label>
                  <input id="work-link" name="link" type="url" placeholder="https://" />
                </div>
                <div className="field">
                  <label htmlFor="work-image">URL gambar (opsional)</label>
                  <input id="work-image" name="image_url" type="url" placeholder="https://" />
                </div>
              </div>
              <div>
                <button className="btn" type="submit">
                  Tambah karya
                </button>
              </div>
            </form>

            <ul className="admin-list">
              {works.map((w) => (
                <li key={w.id} className="admin-item">
                  <div className="admin-item-head">
                    <strong>{w.title}</strong>
                    <span>
                      {w.category} {w.year}
                    </span>
                  </div>
                  <div className="admin-item-actions">
                    <form action={deleteWorkAction}>
                      <input type="hidden" name="id" value={w.id} />
                      <button className="btn btn-quiet btn-danger" type="submit">
                        Hapus
                      </button>
                    </form>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        {tab === 'keahlian' && (
          <section aria-label="Kelola keahlian">
            {params.error === 'nama' && (
              <p className="form-status err" role="alert">
                Nama keahlian wajib diisi.
              </p>
            )}
            <form action={addSkillAction} className="form-grid admin-form">
              <div className="field-row">
                <div className="field">
                  <label htmlFor="skill-name">Nama keahlian</label>
                  <input id="skill-name" name="name" type="text" required />
                </div>
                <div className="field">
                  <label htmlFor="skill-category">Kategori</label>
                  <input id="skill-category" name="category" type="text" placeholder="Desain, Tools" />
                </div>
                <div className="field">
                  <label htmlFor="skill-level">Tingkat (0-100)</label>
                  <input id="skill-level" name="level" type="number" min={0} max={100} defaultValue={70} />
                </div>
              </div>
              <div>
                <button className="btn" type="submit">
                  Tambah keahlian
                </button>
              </div>
            </form>

            <ul className="admin-list">
              {skills.map((s) => (
                <li key={s.id} className="admin-item">
                  <div className="admin-item-head">
                    <strong>{s.name}</strong>
                    <span>
                      {s.category} · {s.level}%
                    </span>
                  </div>
                  <div className="admin-item-actions">
                    <form action={deleteSkillAction}>
                      <input type="hidden" name="id" value={s.id} />
                      <button className="btn btn-quiet btn-danger" type="submit">
                        Hapus
                      </button>
                    </form>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        {tab === 'profil' && (
          <section aria-label="Ubah profil">
            <form action={updateProfileAction} className="form-grid admin-form">
              <div className="field-row">
                <div className="field">
                  <label htmlFor="p-name">Nama</label>
                  <input id="p-name" name="name" type="text" defaultValue={profile.name} />
                </div>
                <div className="field">
                  <label htmlFor="p-role">Peran</label>
                  <input id="p-role" name="role" type="text" defaultValue={profile.role} />
                </div>
              </div>
              <div className="field">
                <label htmlFor="p-tagline">Tagline</label>
                <input id="p-tagline" name="tagline" type="text" defaultValue={profile.tagline} />
              </div>
              <div className="field">
                <label htmlFor="p-bio">Bio</label>
                <textarea id="p-bio" name="bio" defaultValue={profile.bio} />
              </div>
              <div className="field-row">
                <div className="field">
                  <label htmlFor="p-location">Lokasi</label>
                  <input id="p-location" name="location" type="text" defaultValue={profile.location} />
                </div>
                <div className="field">
                  <label htmlFor="p-email">Email</label>
                  <input id="p-email" name="email" type="email" defaultValue={profile.email} />
                </div>
                <div className="field">
                  <label htmlFor="p-wa">WhatsApp</label>
                  <input id="p-wa" name="whatsapp" type="text" defaultValue={profile.whatsapp} />
                </div>
              </div>
              <div className="field-row">
                <div className="field">
                  <label htmlFor="p-ig">Instagram</label>
                  <input id="p-ig" name="instagram" type="text" defaultValue={profile.instagram} />
                </div>
                <div className="field">
                  <label htmlFor="p-behance">Behance</label>
                  <input id="p-behance" name="behance" type="text" defaultValue={profile.behance} />
                </div>
                <div className="field">
                  <label htmlFor="p-dribbble">Dribbble</label>
                  <input id="p-dribbble" name="dribbble" type="text" defaultValue={profile.dribbble} />
                </div>
                <div className="field">
                  <label htmlFor="p-github">GitHub</label>
                  <input id="p-github" name="github" type="text" defaultValue={profile.github} />
                </div>
              </div>
              <div>
                <button className="btn" type="submit">
                  Simpan profil
                </button>
              </div>
            </form>
          </section>
        )}
      </div>
    </main>
  );
}
