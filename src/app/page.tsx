'use client';

import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import NewsCard from '@/components/NewsCard';
import { Badge } from '@/components/ui/badge';
import { Zap, TrendingUp, ArrowRight } from 'lucide-react';

interface Category {
  id: string;
  name: string;
  slug: string;
  color: string | null;
  _count: { news: number };
}

interface NewsItem {
  id: string;
  title: string;
  slug: string;
  summary: string;
  imageUrl: string | null;
  source: string | null;
  createdAt: string;
  category: {
    name: string;
    slug: string;
    color: string | null;
  };
}

export default function Home() {
  const [featured, setFeatured] = useState<NewsItem[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [featuredRes, newsRes, catRes] = await Promise.all([
          fetch('/api/news?featured=true&limit=3'),
          fetch('/api/news?limit=12'),
          fetch('/api/categories'),
        ]);

        const featuredData = await featuredRes.json();
        const newsData = await newsRes.json();
        const catData = await catRes.json();

        setFeatured(featuredData.news || []);
        setNews(newsData.news || []);
        setCategories(catData.categories || []);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  const filteredNews = activeCategory === 'all'
    ? news
    : news.filter(n => n.category.slug === activeCategory);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative bg-gradient-to-br from-blue-950 via-blue-900 to-purple-900 text-white">
          <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
          <div className="container mx-auto px-4 py-16 md:py-24 relative">
            <div className="max-w-3xl">
              <div className="flex items-center gap-2 mb-4">
                <Zap className="h-5 w-5 text-yellow-400" />
                <span className="text-sm font-medium text-yellow-400">Güncel AI Haberleri</span>
              </div>
              <h1 className="text-3xl md:text-5xl font-bold mb-4 leading-tight">
                Yapay Zeka Dünyasını<br />
                <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                  Takip Edin
                </span>
              </h1>
              <p className="text-lg text-blue-100/80 mb-8 max-w-xl">
                En güncel yapay zeka haberleri, makine öğrenmesi gelişmeleri ve üretken AI yenilikleri. AI dünyasındaki son trendleri kaçırmayın.
              </p>
              <div className="flex items-center gap-3">
                <a
                  href="#news"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-white text-blue-900 font-semibold rounded-lg hover:bg-blue-50 transition-colors"
                >
                  Haberleri Keşfet
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Featured News */}
        {featured.length > 0 && (
          <section className="container mx-auto px-4 py-12">
            <div className="flex items-center gap-2 mb-6">
              <TrendingUp className="h-5 w-5 text-blue-600" />
              <h2 className="text-xl font-bold">Öne Çıkan Haberler</h2>
            </div>
            <div className="space-y-6">
              {featured.slice(0, 1).map((item) => (
                <NewsCard key={item.id} news={item} featured />
              ))}
              {featured.length > 1 && (
                <div className="grid md:grid-cols-2 gap-6">
                  {featured.slice(1, 3).map((item) => (
                    <NewsCard key={item.id} news={item} featured />
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* News Grid with Categories */}
        <section id="news" className="container mx-auto px-4 py-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold">Son Haberler</h2>
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap gap-2 mb-8">
            <button
              onClick={() => setActiveCategory('all')}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                activeCategory === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-muted text-muted-foreground hover:bg-accent'
              }`}
            >
              Tümü
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.slug)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  activeCategory === cat.slug
                    ? 'text-white'
                    : 'bg-muted text-muted-foreground hover:bg-accent'
                }`}
                style={activeCategory === cat.slug ? { backgroundColor: cat.color || '#3b82f6' } : {}}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* News Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="rounded-xl border bg-card overflow-hidden animate-pulse">
                  <div className="aspect-[16/9] bg-muted" />
                  <div className="p-4 space-y-3">
                    <div className="h-4 bg-muted rounded w-1/3" />
                    <div className="h-5 bg-muted rounded w-3/4" />
                    <div className="h-3 bg-muted rounded w-full" />
                    <div className="h-3 bg-muted rounded w-2/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredNews.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredNews.map((item) => (
                <NewsCard key={item.id} news={item} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <p className="text-muted-foreground">Bu kategoride henüz haber bulunmuyor.</p>
            </div>
          )}
        </section>

        {/* Categories Overview */}
        <section className="bg-muted/30 py-12">
          <div className="container mx-auto px-4">
            <h2 className="text-xl font-bold mb-6">Kategoriler</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {categories.map((cat) => (
                <a
                  key={cat.id}
                  href={`/kategori/${cat.slug}`}
                  className="flex flex-col items-center gap-2 p-4 rounded-xl border bg-card hover:shadow-md transition-all group"
                >
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center text-white"
                    style={{ backgroundColor: cat.color || '#3b82f6' }}
                  >
                    <Zap className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-medium text-center group-hover:text-blue-600 transition-colors">
                    {cat.name}
                  </span>
                  <Badge variant="secondary" className="text-[10px]">
                    {cat._count.news} haber
                  </Badge>
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
