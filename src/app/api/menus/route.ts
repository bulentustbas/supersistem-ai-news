import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAdminFromCookie } from '@/lib/auth';

export async function GET() {
  try {
    const menus = await db.menu.findMany({
      where: { parentId: null },
      include: { children: { orderBy: { order: 'asc' } } },
      orderBy: { order: 'asc' },
    });
    return NextResponse.json({ menus });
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
    const { title, slug, url, order, parentId, isActive } = body;

    if (!title || !slug) {
      return NextResponse.json({ error: 'Başlık ve slug gereklidir' }, { status: 400 });
    }

    const menu = await db.menu.create({
      data: {
        title,
        slug,
        url: url || null,
        order: order || 0,
        parentId: parentId || null,
        isActive: isActive !== undefined ? isActive : true,
      },
      include: { children: true },
    });

    return NextResponse.json({ menu }, { status: 201 });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Sunucu hatası';
    if (msg.includes('Unique')) {
      return NextResponse.json({ error: 'Bu slug zaten kullanılıyor' }, { status: 409 });
    }
    return NextResponse.json({ error: 'Sunucu hatası' }, { status: 500 });
  }
}
