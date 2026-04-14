import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const news = await db.news.findUnique({
      where: { slug },
      include: { category: true },
    });

    if (!news || !news.isPublished) {
      return NextResponse.json({ error: 'Haber bulunamadı' }, { status: 404 });
    }

    return NextResponse.json({ news });
  } catch {
    return NextResponse.json({ error: 'Sunucu hatası' }, { status: 500 });
  }
}
