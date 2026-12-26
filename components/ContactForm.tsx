'use client';

import { useState } from 'react';

type FieldErrors = Record<string, string>;

type Status = { kind: 'idle' } | { kind: 'sending' } | { kind: 'ok'; text: string } | { kind: 'err'; text: string };

export default function ContactForm() {
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [errors, setErrors] = useState<FieldErrors>({});

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    const payload = {
      name: String(data.get('name') ?? ''),
      email: String(data.get('email') ?? ''),
      subject: String(data.get('subject') ?? ''),
      body: String(data.get('body') ?? ''),
    };

    setStatus({ kind: 'sending' });
    setErrors({});

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        errors?: FieldErrors;
        message?: string;
      };

      if (!res.ok || !json.ok) {
        if (json.errors) setErrors(json.errors);
        setStatus({
          kind: 'err',
          text: json.message || 'Pesan belum terkirim. Periksa isian yang ditandai lalu coba lagi.',
        });
        return;
      }

      form.reset();
      setStatus({ kind: 'ok', text: 'Pesan sudah masuk. Balasan dikirim ke email yang kamu tulis.' });
    } catch {
      setStatus({
        kind: 'err',
        text: 'Koneksi ke server gagal. Periksa jaringan lalu kirim ulang.',
      });
    }
  }

  const sending = status.kind === 'sending';

  return (
    <form className="form-grid" onSubmit={onSubmit} noValidate>
      <div className="field-row">
        <div className="field">
          <label htmlFor="contact-name">Nama</label>
          <input id="contact-name" name="name" type="text" autoComplete="name" aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'err-name' : undefined} />
          {errors.name && (
            <span className="field-error" id="err-name">
              {errors.name}
            </span>
          )}
        </div>
        <div className="field">
          <label htmlFor="contact-email">Email</label>
          <input id="contact-email" name="email" type="email" autoComplete="email" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'err-email' : undefined} />
          {errors.email && (
            <span className="field-error" id="err-email">
              {errors.email}
            </span>
          )}
        </div>
      </div>

      <div className="field">
        <label htmlFor="contact-subject">Subjek (opsional)</label>
        <input id="contact-subject" name="subject" type="text" />
      </div>

      <div className="field">
        <label htmlFor="contact-body">Pesan</label>
        <textarea id="contact-body" name="body" aria-invalid={Boolean(errors.body)} aria-describedby={errors.body ? 'err-body' : undefined} />
        {errors.body && (
          <span className="field-error" id="err-body">
            {errors.body}
          </span>
        )}
      </div>

      <div>
        <button className="btn" type="submit" disabled={sending}>
          {sending ? 'Mengirim...' : 'Kirim pesan'}
        </button>
      </div>

      {status.kind === 'ok' && (
        <p className="form-status ok" role="status">
          {status.text}
        </p>
      )}
      {status.kind === 'err' && (
        <p className="form-status err" role="alert">
          {status.text}
        </p>
      )}
    </form>
  );
}
