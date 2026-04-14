'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Newspaper, Eye, FileEdit, Tags, Zap, RefreshCw, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';

interface Stats {
  total: number;
  published: number;
  draft: number;
  categories: number;
}

interface RecentNews {
  id: string;
  title: string;
  slug: string;
  isPublished: boolean;
  createdAt: string;
  category: { name: string; color: string | null };
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats>({ total: 0, published: 0, draft: 0, categories: 0 });
  const [recent, setRecent] = useState<RecentNews[]>([]);
  const [collecting, setCollecting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [newsRes, catRes] = await Promise.all([
          fetch('/api/news?admin=true&limit=5'),
          fetch('/api/categories'),
        ]);

        const newsData = await newsRes.json();
        const catData = await catRes.json();

        const allNews = newsData.news || [];
        setStats({
          total: newsData.pagination?.total || allNews.length,
          published: allNews.filter((n: RecentNews) => n.isPublished).length,
          draft: allNews.filter((n: RecentNews) => !n.isPublished).length,
          categories: catData.categories?.length || 0,
        });
        setRecent(allNews.slice(0, 5));
      } catch (error) {
        console.error('Error:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  async function handleCollect() {
    setCollecting(true);
    try {
      const res = await fetch('/api/collect', { method: 'POST' });
      const data = await res.json();

      if (res.ok) {
        toast.success(`${data.collected} yeni haber toplandı!`);
      } else {
        toast.error(data.error || 'Toplama hatası');
      }
    } catch {
      toast.error('Bağlantı hatası');
    } finally {
      setCollecting(false);
    }
  }

  const statCards = [
    { title: 'Toplam Haber', value: stats.total, icon: Newspaper, color: 'text-blue-600' },
    { title: 'Yayınlanan', value: stats.published, icon: Eye, color: 'text-green-600' },
    { title: 'Taslak', value: stats.draft, icon: FileEdit, color: 'text-orange-600' },
    { title: 'Kategoriler', value: stats.categories, icon: Tags, color: 'text-purple-600' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-muted-foreground">Supersistem yönetim paneline hoş geldiniz</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleCollect} disabled={collecting} variant="outline">
            {collecting ? (
              <span className="flex items-center gap-2">
                <RefreshCw className="h-4 w-4 animate-spin" />
                Toplanıyor...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Zap className="h-4 w-4" />
                AI Haber Topla
              </span>
            )}
          </Button>
          <Link href="/">
            <Button variant="outline" className="flex items-center gap-2">
              <ExternalLink className="h-4 w-4" />
              Siteyi Gör
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statCards.map((stat) => (
          <Card key={stat.title}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">{stat.title}</p>
                  <p className="text-2xl font-bold">{stat.value}</p>
                </div>
                <stat.icon className={`h-8 w-8 ${stat.color} opacity-20`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent News */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Son Haberler</CardTitle>
          <Link href="/admin/haberler">
            <Button variant="ghost" size="sm">Tümünü Gör</Button>
          </Link>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-12 bg-muted rounded animate-pulse" />
              ))}
            </div>
          ) : recent.length > 0 ? (
            <div className="space-y-2">
              {recent.map((news) => (
                <div key={news.id} className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="flex items-center gap-3">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: news.category.color || '#3b82f6' }}
                    />
                    <div>
                      <p className="text-sm font-medium line-clamp-1">{news.title}</p>
                      <p className="text-xs text-muted-foreground">{news.category.name}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      news.isPublished
                        ? 'bg-green-100 text-green-700'
                        : 'bg-orange-100 text-orange-700'
                    }`}>
                      {news.isPublished ? 'Yayında' : 'Taslak'}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(news.createdAt).toLocaleDateString('tr-TR')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-8">Henüz haber yok</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
