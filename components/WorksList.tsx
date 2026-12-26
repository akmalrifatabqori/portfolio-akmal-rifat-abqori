'use client';

import { useMemo, useState } from 'react';
import type { Work } from '@/lib/types';

type Props = {
  works: Work[];
};

export default function WorksList({ works }: Props) {
  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const w of works) {
      if (w.category.trim()) set.add(w.category.trim());
    }
    return Array.from(set);
  }, [works]);

  const [active, setActive] = useState<string>('Semua');

  const visible = active === 'Semua' ? works : works.filter((w) => w.category.trim() === active);

  if (works.length === 0) {
    return (
      <p className="empty-note">
        Belum ada karya yang ditambahkan. Entri karya bisa diisi lewat panel admin di /admin.
      </p>
    );
  }

  return (
    <>
      {categories.length > 1 && (
        <div className="work-filters" role="group" aria-label="Saring karya berdasarkan kategori">
          {['Semua', ...categories].map((cat) => (
            <button
              key={cat}
              type="button"
              className="filter-btn"
              aria-pressed={active === cat}
              onClick={() => setActive(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      <ol className="work-list">
        {visible.map((work, i) => (
          <li className="work-item" key={work.id}>
            <span className="work-index" aria-hidden="true">
              {String(i + 1).padStart(2, '0')}
            </span>
            <div>
              <h3 className="work-title">{work.title}</h3>
              {work.description && <p className="work-desc">{work.description}</p>}
            </div>
            <div className="work-side">
              {work.category && <span>{work.category}</span>}
              {work.year && <span>{work.year}</span>}
              {work.is_sample === 1 && <span className="work-sample">Contoh, belum diganti</span>}
              {work.link && (
                <a className="work-link" href={work.link} target="_blank" rel="noopener noreferrer">
                  Lihat karya
                </a>
              )}
            </div>
            {work.image_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="work-thumb" src={work.image_url} alt={`Pratinjau ${work.title}`} loading="lazy" />
            )}
          </li>
        ))}
      </ol>
    </>
  );
}
