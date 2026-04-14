import { PrismaClient } from '@prisma/client';
import ZAI from 'z-ai-web-dev-sdk';

const db = new PrismaClient();

const SEARCH_QUERIES = [
  "latest artificial intelligence news today 2025",
  "yapay zeka haberleri son dakika",
  "machine learning breakthroughs 2025",
  "generative AI news latest",
];

async function collectNews() {
  console.log(`[${new Date().toISOString()}] AI Haber toplama baslatildi...`);
  
  try {
    const zai = await ZAI.create();

    const defaultCategorySetting = await db.settings.findUnique({ where: { key: 'default_category_slug' } });
    const defaultCategorySlug = defaultCategorySetting?.value || 'yapay-zeka';
    const category = await db.category.findUnique({ where: { slug: defaultCategorySlug } });

    if (!category) {
      console.error('Varsayilan kategori bulunamadi!');
      return;
    }

    const collectedNews: any[] = [];
    const processedUrls = new Set<string>();

    for (const query of SEARCH_QUERIES) {
      try {
        console.log(`Arama: "${query}"`);
        const searchResults = await zai.functions.invoke("web_search", {
          query,
          num: 5
        });

        if (!searchResults || !Array.isArray(searchResults)) continue;

        for (const result of searchResults) {
          const url = result.url || '';
          if (!url || processedUrls.has(url)) continue;
          processedUrls.add(url);

          const title = result.name || 'Basliksiz';
          const snippet = result.snippet || '';
          const hostname = (() => { try { return new URL(url).hostname; } catch { return 'AI Toplama'; } })();

          const existing = await db.news.findFirst({ where: { title } });
          if (existing) continue;

          try {
            const completion = await zai.chat.completions.create({
              messages: [
                {
                  role: "system",
                  content: "Sen bir AI haber editorusun. Verilen kaynaklari kullanarak profesyonel bir AI haber makalesi yaz. Turkce yaz. JSON formatinda dondur: {\"title\": \"baslik\", \"summary\": \"2-3 cumle ozet\", \"content\": \"detayli markdown icerik\"}"
                },
                {
                  role: "user",
                  content: `Bu kaynaga dayanarak bir haber makalesi yaz:\nBaslik: ${title}\nIcerik: ${snippet}\nURL: ${url}`
                }
              ]
            });

            const responseText = completion.choices?.[0]?.message?.content || '';

            let parsed: { title?: string; summary?: string; content?: string };
            try {
              const jsonMatch = responseText.match(/\{[\s\S]*\}/);
              parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
            } catch {
              parsed = { title, summary: snippet.substring(0, 200), content: responseText };
            }

            const newsTitle = parsed.title || title;
            const newsSummary = parsed.summary || snippet.substring(0, 200);
            const newsContent = parsed.content || responseText || snippet;

            const slug = newsTitle
              .toLowerCase()
              .replace(/[^a-z0-9\s-]/g, '')
              .replace(/\s+/g, '-')
              .replace(/-+/g, '-')
              .substring(0, 80) + '-' + Date.now();

            const news = await db.news.create({
              data: {
                title: newsTitle,
                slug,
                summary: newsSummary,
                content: newsContent,
                source: hostname,
                sourceUrl: url,
                categoryId: category.id,
                isPublished: false,
                isFeatured: false,
              },
              include: { category: true },
            });

            collectedNews.push(news);
            console.log(`  + Toplandi: ${newsTitle}`);
          } catch (err) {
            console.error(`  - LLM hatasi: ${title}`);
          }
        }

        await new Promise(resolve => setTimeout(resolve, 2000));
      } catch (err) {
        console.error(`Arama hatasi: "${query}"`, err);
      }
    }

    let publishedCount = 0;
    for (const news of collectedNews) {
      try {
        await db.news.update({
          where: { id: news.id },
          data: {
            isPublished: true,
            publishedAt: new Date(),
          },
        });
        publishedCount++;
        console.log(`  >> Yayinlandi: ${news.title}`);
      } catch (err) {
        console.error(`  - Yayin hatasi: ${news.title}`);
      }
    }

    await db.settings.upsert({
      where: { key: 'last_collect_time' },
      update: { value: new Date().toISOString() },
      create: { key: 'last_collect_time', value: new Date().toISOString() },
    });

    console.log(`\nToplam: ${collectedNews.length} haber toplandi, ${publishedCount} haber yayinlandi`);

  } catch (error) {
    console.error('Toplama hatasi:', error);
  } finally {
    await db.$disconnect();
  }
}

collectNews();
