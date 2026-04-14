import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAdminFromCookie } from '@/lib/auth';

export async function POST() {
  try {
    const admin = await getAdminFromCookie();
    if (!admin) {
      return NextResponse.json({ error: 'Yetkilendirme gerekli' }, { status: 401 });
    }

    // Dynamic import for z-ai-web-dev-sdk (backend only)
    const ZAI = (await import('z-ai-web-dev-sdk')).default;
    const zai = await ZAI.create();

    // Search for latest AI news
    const searchResults = await zai.functions.invoke("web_search", {
      query: "latest artificial intelligence news today 2025",
      num: 10
    });

    // web_search returns an array of SearchFunctionResultItem directly
    if (!searchResults || !Array.isArray(searchResults)) {
      return NextResponse.json({ error: 'Arama sonuçları alınamadı' }, { status: 500 });
    }

    // Get default category
    const defaultCategorySetting = await db.settings.findUnique({ where: { key: 'default_category_slug' } });
    const defaultCategorySlug = defaultCategorySetting?.value || 'yapay-zeka';
    const category = await db.category.findUnique({ where: { slug: defaultCategorySlug } });

    if (!category) {
      return NextResponse.json({ error: 'Varsayılan kategori bulunamadı' }, { status: 500 });
    }

    const collectedNews: unknown[] = [];

    // Process top 5 results
    const results = searchResults.slice(0, 5);

    for (const result of results) {
      try {
        const title = result.name || 'Başlıksız Haber';
        const snippet = result.snippet || '';
        const url = result.url || '';

        // Generate article using LLM
        const completion = await zai.chat.completions.create({
          messages: [
            {
              role: "system",
              content: "Sen bir AI haber editörüsün. Verilen kaynakları kullanarak profesyonel bir AI haber makalesi yaz. Türkçe yaz. Başlık, özet (2-3 cümle) ve detaylı içerik oluştur. Format: JSON olarak {title, summary, content} döndür."
            },
            {
              role: "user",
              content: `Bu kaynağa dayanarak bir haber makalesi yaz:\nBaşlık: ${title}\nİçerik: ${snippet}\nURL: ${url}`
            }
          ]
        });

        const responseText = completion.choices?.[0]?.message?.content || '';

        let parsed: { title?: string; summary?: string; content?: string };
        try {
          // Try to extract JSON from response
          const jsonMatch = responseText.match(/\{[\s\S]*\}/);
          parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
        } catch {
          parsed = { title, summary: snippet, content: responseText };
        }

        const newsTitle = parsed.title || title;
        const newsSummary = parsed.summary || snippet.substring(0, 200);
        const newsContent = parsed.content || responseText || snippet;

        // Generate slug from title
        const slug = newsTitle
          .toLowerCase()
          .replace(/[^a-z0-9ğüşıöçĞÜŞİÖÇ\s-]/g, '')
          .replace(/\s+/g, '-')
          .replace(/-+/g, '-')
          .substring(0, 80) + '-' + Date.now();

        // Check if news with similar title exists
        const existing = await db.news.findFirst({ where: { title: newsTitle } });
        if (existing) continue;

        const news = await db.news.create({
          data: {
            title: newsTitle,
            slug,
            summary: newsSummary,
            content: newsContent,
            source: url ? new URL(url).hostname : 'AI Toplama',
            sourceUrl: url,
            categoryId: category.id,
            isPublished: false,
            isFeatured: false,
          },
          include: { category: true },
        });

        collectedNews.push(news);
      } catch (err) {
        console.error('Error processing result:', err);
        continue;
      }
    }

    // Update last collect time
    await db.settings.upsert({
      where: { key: 'last_collect_time' },
      update: { value: new Date().toISOString() },
      create: { key: 'last_collect_time', value: new Date().toISOString() },
    });

    return NextResponse.json({
      success: true,
      collected: collectedNews.length,
      news: collectedNews,
    });
  } catch (error) {
    console.error('Collect error:', error);
    return NextResponse.json({ error: 'Haber toplama hatası' }, { status: 500 });
  }
}
