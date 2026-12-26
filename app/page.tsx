import ContactForm from '@/components/ContactForm';
import ThemeToggle from '@/components/ThemeToggle';
import WorksList from '@/components/WorksList';
import { getProfile, getSkills, getWorks } from '@/lib/content';

export const dynamic = 'force-dynamic';

function socialHref(kind: 'instagram' | 'behance' | 'dribbble' | 'github', value: string): string | null {
  const v = value.trim();
  if (!v) return null;
  if (/^https?:\/\//i.test(v)) return v;
  const handle = v.replace(/^@/, '');
  switch (kind) {
    case 'instagram':
      return `https://instagram.com/${handle}`;
    case 'behance':
      return `https://behance.net/${handle}`;
    case 'dribbble':
      return `https://dribbble.com/${handle}`;
    case 'github':
      return `https://github.com/${handle}`;
  }
}

function waHref(value: string): string | null {
  const digits = value.replace(/[^0-9]/g, '');
  if (!digits) return null;
  if (digits.startsWith('0')) return `https://wa.me/62${digits.slice(1)}`;
  return `https://wa.me/${digits}`;
}

export default function HomePage() {
  const profile = getProfile();
  const works = getWorks();
  const skills = getSkills();

  const name = profile.name || 'Akmal Rifat Abqori';
  const role = profile.role || 'Desainer & Kreator';

  const skillGroups = new Map<string, typeof skills>();
  for (const skill of skills) {
    const key = skill.category.trim() || 'Umum';
    const list = skillGroups.get(key) ?? [];
    list.push(skill);
    skillGroups.set(key, list);
  }

  const socials: Array<{ label: string; href: string }> = [];
  const ig = socialHref('instagram', profile.instagram);
  if (ig) socials.push({ label: 'Instagram', href: ig });
  const bh = socialHref('behance', profile.behance);
  if (bh) socials.push({ label: 'Behance', href: bh });
  const dr = socialHref('dribbble', profile.dribbble);
  if (dr) socials.push({ label: 'Dribbble', href: dr });
  const gh = socialHref('github', profile.github);
  if (gh) socials.push({ label: 'GitHub', href: gh });
  const wa = waHref(profile.whatsapp);
  if (wa) socials.push({ label: 'WhatsApp', href: wa });

  return (
    <>
      <a className="skip-link" href="#karya">
        Lompat ke karya
      </a>

      <header className="site-header">
        <div className="container">
          <a className="brand" href="#atas">
            {name}
          </a>
          <nav className="site-nav" aria-label="Navigasi utama">
            <a className="nav-link" href="#karya">
              Karya
            </a>
            <a className="nav-link" href="#keahlian">
              Keahlian
            </a>
            <a className="nav-link" href="#tentang">
              Tentang
            </a>
            <a className="nav-link" href="#kontak">
              Kontak
            </a>
            <ThemeToggle />
          </nav>
        </div>
      </header>

      <main id="atas">
        <section className="hero">
          <div className="container">
            <div className="hero-grid">
              <div>
                <p className="hero-kicker">{role}</p>
                <h1 className="hero-name">
                  {name.split(' ').slice(0, 1).join(' ')}
                  <br />
                  <em>{name.split(' ').slice(1).join(' ') || 'Portofolio'}</em>
                </h1>
              </div>
              <dl className="hero-meta">
                {profile.location && (
                  <div>
                    <dt>Lokasi</dt>
                    <dd>{profile.location}</dd>
                  </div>
                )}
                <div>
                  <dt>Bidang</dt>
                  <dd>{role}</dd>
                </div>
                {profile.email && (
                  <div>
                    <dt>Email</dt>
                    <dd>
                      <a href={`mailto:${profile.email}`}>{profile.email}</a>
                    </dd>
                  </div>
                )}
              </dl>
            </div>
            {profile.tagline && <p className="hero-tagline">{profile.tagline}</p>}
          </div>
        </section>

        <section className="section" id="karya" aria-labelledby="judul-karya">
          <div className="container">
            <div className="section-head">
              <span className="section-num" aria-hidden="true">
                01
              </span>
              <h2 className="section-title" id="judul-karya">
                Karya terpilih
              </h2>
            </div>
            <WorksList works={works} />
          </div>
        </section>

        <section className="section" id="keahlian" aria-labelledby="judul-keahlian">
          <div className="container">
            <div className="section-head">
              <span className="section-num" aria-hidden="true">
                02
              </span>
              <h2 className="section-title" id="judul-keahlian">
                Keahlian
              </h2>
            </div>
            {skills.length === 0 ? (
              <p className="empty-note">Daftar keahlian belum diisi. Bisa ditambahkan lewat panel admin.</p>
            ) : (
              Array.from(skillGroups.entries()).map(([category, list]) => (
                <div className="skills-grid" key={category}>
                  <h3 className="skill-category">{category}</h3>
                  <ul className="skill-list">
                    {list.map((skill) => (
                      <li className="skill-row" key={skill.id}>
                        <span className="skill-name">{skill.name}</span>
                        <span className="skill-bar" aria-hidden="true">
                          <span style={{ width: `${Math.max(0, Math.min(100, skill.level))}%` }} />
                        </span>
                        <span className="skill-level">{skill.level}%</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="section" id="tentang" aria-labelledby="judul-tentang">
          <div className="container">
            <div className="section-head">
              <span className="section-num" aria-hidden="true">
                03
              </span>
              <h2 className="section-title" id="judul-tentang">
                Tentang
              </h2>
            </div>
            <div className="about-grid">
              <p className="about-bio">
                {profile.bio ||
                  'Bio belum diisi. Profil lengkap bisa diperbarui dari panel admin di /admin tanpa mengubah kode.'}
              </p>
              <ul className="about-links">
                {socials.map((s) => (
                  <li key={s.label}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer">
                      {s.label}
                    </a>
                  </li>
                ))}
                {socials.length === 0 && (
                  <li className="admin-note">Tautan media sosial belum diisi.</li>
                )}
              </ul>
            </div>
          </div>
        </section>

        <section className="section" id="kontak" aria-labelledby="judul-kontak">
          <div className="container">
            <div className="section-head">
              <span className="section-num" aria-hidden="true">
                04
              </span>
              <h2 className="section-title" id="judul-kontak">
                Kontak
              </h2>
            </div>
            <div className="contact-grid">
              <ContactForm />
              <div className="contact-side">
                <p>Pesan dari formulir ini tersimpan di database dan bisa dibaca lewat panel admin.</p>
                {profile.email && (
                  <p>
                    Atau kirim email langsung ke <a href={`mailto:${profile.email}`}>{profile.email}</a>.
                  </p>
                )}
                {wa && (
                  <p>
                    Chat lewat <a href={wa} target="_blank" rel="noopener noreferrer">WhatsApp</a>.
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container">
          <span>
            © {new Date().getFullYear()} {name}
          </span>
          <span>{role}</span>
        </div>
      </footer>
    </>
  );
}
