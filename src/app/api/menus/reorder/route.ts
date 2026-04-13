import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAdminFromCookie } from '@/lib/auth';

export async function PUT(request: NextRequest) {
  try {
    const admin = await getAdminFromCookie();
    if (!admin) {
      return NextResponse.json({ error: 'Yetkilendirme gerekli' }, { status: 401 });
    }

    const { items } = await request.json() as { items: { id: string; order: number; parentId?: string | null }[] };

    for (const item of items) {
      await db.menu.update({
        where: { id: item.id },
        data: {
          order: item.order,
          ...(item.parentId !== undefined && { parentId: item.parentId }),
        },
      });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Sunucu hatası' }, { status: 500 });
  }
}
