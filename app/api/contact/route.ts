import { NextResponse } from 'next/server';
import { createMessage, validateMessage } from '@/lib/content';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ ok: false, message: 'Format permintaan tidak valid.' }, { status: 400 });
  }

  const result = validateMessage(payload);
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, message: 'Ada isian yang perlu diperbaiki.', errors: result.errors },
      { status: 422 },
    );
  }

  try {
    const id = createMessage(result.value);
    return NextResponse.json({ ok: true, id }, { status: 201 });
  } catch {
    return NextResponse.json(
      { ok: false, message: 'Pesan gagal disimpan. Coba lagi beberapa saat.' },
      { status: 500 },
    );
  }
}
