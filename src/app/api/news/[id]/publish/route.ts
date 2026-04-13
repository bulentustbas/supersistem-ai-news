import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAdminFromCookie } from '@/lib/auth';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await getAdminFromCookie();
    if (!admin) {
      return NextResponse.json({ error: 'Yetkilendirme gerekli' }, { status: 401 });
    }

    const { id } = await params;
    const news = await db.news.findUnique({ where: { id } });
    if (!news) {
      return NextResponse.json({ error: 'Haber bulunamadı' }, { status: 404 });
    }

    const updated = await db.news.update({
      where: { id },
      data: {
        isPublished: !news.isPublished,
        publishedAt: !news.isPublished ? new Date() : null,
      },
      include: { category: true },
    });

    return NextResponse.json({ news: updated });
  } catch {
    return NextResponse.json({ error: 'Sunucu hatası' }, { status: 500 });
  }
}
