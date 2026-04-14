import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAdminFromCookie } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '12');
    const category = searchParams.get('category');
    const search = searchParams.get('search');
    const published = searchParams.get('published');
    const featured = searchParams.get('featured');
    const adminMode = searchParams.get('admin') === 'true';

    const where: Record<string, unknown> = {};

    if (!adminMode) {
      where.isPublished = true;
    } else {
      if (published !== null && published !== undefined) {
        where.isPublished = published === 'true';
      }
    }

    if (featured === 'true') {
      where.isFeatured = true;
    }

    if (category) {
      where.category = { slug: category };
    }

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { summary: { contains: search } },
      ];
    }

    const [news, total] = await Promise.all([
      db.news.findMany({
        where,
        include: { category: true },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.news.count({ where }),
    ]);

    return NextResponse.json({
      news,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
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
    const { title, slug, summary, content, source, sourceUrl, imageUrl, categoryId, isPublished, isFeatured } = body;

    if (!title || !slug || !summary || !content || !categoryId) {
      return NextResponse.json({ error: 'Başlık, slug, özet, içerik ve kategori gereklidir' }, { status: 400 });
    }

    const news = await db.news.create({
      data: {
        title,
        slug,
        summary,
        content,
        source: source || null,
        sourceUrl: sourceUrl || null,
        imageUrl: imageUrl || null,
        categoryId,
        isPublished: isPublished || false,
        isFeatured: isFeatured || false,
        publishedAt: isPublished ? new Date() : null,
      },
      include: { category: true },
    });

    return NextResponse.json({ news }, { status: 201 });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Sunucu hatası';
    if (msg.includes('Unique')) {
      return NextResponse.json({ error: 'Bu slug zaten kullanılıyor' }, { status: 409 });
    }
    return NextResponse.json({ error: 'Sunucu hatası' }, { status: 500 });
  }
}
