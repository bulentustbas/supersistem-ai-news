'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import NewsCard from '@/components/NewsCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, ExternalLink, ArrowLeft, Share2, Clock } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface NewsDetail {
  id: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  source: string | null;
  sourceUrl: string | null;
  imageUrl: string | null;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
  category: {
    id: string;
    name: string;
    slug: string;
    color: string | null;
  };
}

export default function NewsDetailPage() {
  const params = useParams();
  const [news, setNews] = useState<NewsDetail | null>(null);
  const [related, setRelated] = useState<unknown[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchNews() {
      try {
        const res = await fetch(`/api/news/detail/${params.slug}`);
        if (res.ok) {
          const data = await res.json();
          setNews(data.news);

          const relatedRes = await fetch(`/api/news?category=${data.news.category.slug}&limit=4`);
          if (relatedRes.ok) {
            const relatedData = await relatedRes.json();
            setRelated((relatedData.news || []).filter((n: { id: string }) => n.id !== data.news.id));
          }
        }
      } catch (error) {
        console.error('Error:', error);
      } finally {
        setLoading(false);
      }
    }

    if (params.slug) fetchNews();
  }, [params.slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 container mx-auto px-4 py-12">
          <div className="animate-pulse max-w-3xl mx-auto space-y-4">
            <div className="h-8 bg-muted rounded w-3/4" />
            <div className="h-4 bg-muted rounded w-1/3" />
            <div className="aspect-[16/9] bg-muted rounded-xl" />
            <div className="space-y-3">
              <div className="h-4 bg-muted rounded" />
              <div className="h-4 bg-muted rounded w-5/6" />
              <div className="h-4 bg-muted rounded w-4/6" />
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!news) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 container mx-auto px-4 py-24 text-center">
          <h1 className="text-2xl font-bold mb-4">Haber Bulunamadı</h1>
          <p className="text-muted-foreground mb-6">Aradığınız haber mevcut değil veya kaldırılmış olabilir.</p>
          <Link href="/">
            <Button>Ana Sayfaya Dön</Button>
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const categoryColor = news.category.color || '#3b82f6';

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="relative">
          {news.imageUrl && (
            <div className="w-full h-[300px] md:h-[400px] overflow-hidden">
              <img src={news.imageUrl} alt={news.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
            </div>
          )}
        </div>

        <div className="container mx-auto px-4 -mt-24 relative z-10">
          <div className="max-w-3xl mx-auto">
            <Link href="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors">
              <ArrowLeft className="h-3 w-3" />
              Geri Dön
            </Link>

            <div className="flex items-center gap-3 mb-4">
              <Badge className="text-white" style={{ backgroundColor: categoryColor }}>
                {news.category.name}
              </Badge>
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Calendar className="h-3 w-3" />
                {new Date(news.createdAt).toLocaleDateString('tr-TR', { year: 'numeric', month: 'long', day: 'numeric' })}
              </span>
            </div>

            <h1 className="text-2xl md:text-4xl font-bold mb-4 leading-tight">{news.title}</h1>
            <p className="text-lg text-muted-foreground mb-6 leading-relaxed">{news.summary}</p>

            <div className="flex items-center gap-4 mb-8 pb-8 border-b">
              {news.source && (
                <span className="flex items-center gap-1 text-sm text-muted-foreground">
                  <ExternalLink className="h-3 w-3" />
                  Kaynak: {news.source}
                </span>
              )}
              {news.sourceUrl && (
                <a href={news.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:underline">
                  Orijinal Makale
                </a>
              )}
              <button
                onClick={() => {
                  if (navigator.share) {
                    navigator.share({ title: news.title, url: window.location.href });
                  } else {
                    navigator.clipboard.writeText(window.location.href);
                  }
                }}
                className="ml-auto flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <Share2 className="h-3 w-3" />
                Paylaş
              </button>
            </div>

            <article className="prose prose-neutral max-w-none dark:prose-invert prose-headings:font-bold prose-h2:text-xl prose-h3:text-lg prose-a:text-blue-600">
              <ReactMarkdown>{news.content}</ReactMarkdown>
            </article>

            {related.length > 0 && (
              <div className="mt-16 pt-8 border-t">
                <h2 className="text-xl font-bold mb-6">İlgili Haberler</h2>
                <div className="grid md:grid-cols-2 gap-6">
                  {related.slice(0, 4).map((item: any) => (
                    <NewsCard key={item.id} news={item} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
