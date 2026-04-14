import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAdminFromCookie } from '@/lib/auth';

export async function GET() {
  try {
    const categories = await db.category.findMany({
      include: { _count: { select: { news: true } } },
      orderBy: { order: 'asc' },
    });
    return NextResponse.json({ categories });
  } catch {
    return NextResponse.json({ error: 'Sunucu hatası' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const admin = await getAdminFromCookie();
    if (!admin) {
      return NextResponse.json({ error: 'Yetkilendirme gerekli' }, { status: 401 });
    }

    const body = await request.json();
    const { name, slug, icon, color, order } = body;

    if (!name || !slug) {
      return NextResponse.json({ error: 'İsim ve slug gereklidir' }, { status: 400 });
    }

    const category = await db.category.create({
      data: {
        name,
        slug,
        icon: icon || null,
        color: color || null,
        order: order || 0,
      },
    });

    return NextResponse.json({ category }, { status: 201 });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Sunucu hatası';
    if (msg.includes('Unique')) {
      return NextResponse.json({ error: 'Bu isim veya slug zaten kullanılıyor' }, { status: 409 });
    }
    return NextResponse.json({ error: 'Sunucu hatası' }, { status: 500 });
  }
}
