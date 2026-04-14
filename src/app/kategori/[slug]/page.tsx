'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import NewsCard from '@/components/NewsCard';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Zap } from 'lucide-react';

interface CategoryInfo {
  id: string;
  name: string;
  slug: string;
  color: string | null;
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

export default function CategoryPage() {
  const params = useParams();
  const [category, setCategory] = useState<CategoryInfo | null>(null);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [categories, setCategories] = useState<CategoryInfo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [newsRes, catRes] = await Promise.all([
          fetch(`/api/news?category=${params.slug}&limit=24`),
          fetch('/api/categories'),
        ]);

        const newsData = await newsRes.json();
        const catData = await catRes.json();

        setNews(newsData.news || []);
        setCategories(catData.categories || []);

        const currentCat = (catData.categories || []).find((c: CategoryInfo) => c.slug === params.slug);
        setCategory(currentCat || null);
      } catch (error) {
        console.error('Error:', error);
      } finally {
        setLoading(false);
      }
    }

    if (params.slug) fetchData();
  }, [params.slug]);

  const categoryColor = category?.color || '#3b82f6';

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Category Header */}
        <div className="bg-gradient-to-r from-blue-950 to-purple-900 text-white">
          <div className="container mx-auto px-4 py-12">
            <Link href="/" className="inline-flex items-center gap-1 text-sm text-blue-200 hover:text-white mb-4 transition-colors">
              <ArrowLeft className="h-3 w-3" />
              Ana Sayfa
            </Link>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg flex items-center justify-center text-white" style={{ backgroundColor: categoryColor }}>
                <Zap className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold">{category?.name || 'Kategori'}</h1>
                <p className="text-blue-200 text-sm">{news.length} haber</p>
              </div>
            </div>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="border-b bg-background/95 backdrop-blur sticky top-16 z-40">
          <div className="container mx-auto px-4">
            <div className="flex gap-2 overflow-x-auto py-3 scrollbar-hide">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/kategori/${cat.slug}`}
                  className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                    cat.slug === params.slug ? 'text-white' : 'bg-muted text-muted-foreground hover:bg-accent'
                  }`}
                  style={cat.slug === params.slug ? { backgroundColor: cat.color || '#3b82f6' } : {}}
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* News Grid */}
        <div className="container mx-auto px-4 py-8">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="rounded-xl border bg-card overflow-hidden animate-pulse">
                  <div className="aspect-[16/9] bg-muted" />
                  <div className="p-4 space-y-3">
                    <div className="h-4 bg-muted rounded w-1/3" />
                    <div className="h-5 bg-muted rounded w-3/4" />
                    <div className="h-3 bg-muted rounded w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : news.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {news.map((item) => (
                <NewsCard key={item.id} news={item} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <p className="text-muted-foreground mb-4">Bu kategoride henüz haber bulunmuyor.</p>
              <Link href="/">
                <Button variant="outline">Ana Sayfaya Dön</Button>
              </Link>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
