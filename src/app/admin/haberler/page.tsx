'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Plus, Search, Trash2, Edit, Eye, EyeOff, Star, Zap, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

interface Category {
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
  content: string;
  source: string | null;
  sourceUrl: string | null;
  imageUrl: string | null;
  categoryId: string;
  isPublished: boolean;
  isFeatured: boolean;
  createdAt: string;
  category: { name: string; slug: string; color: string | null };
}

const emptyForm = {
  title: '',
  slug: '',
  summary: '',
  content: '',
  source: '',
  sourceUrl: '',
  imageUrl: '',
  categoryId: '',
  isPublished: false,
  isFeatured: false,
};

export default function AdminNewsPage() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [collecting, setCollecting] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    fetchNews();
    fetchCategories();
  }, []);

  async function fetchNews() {
    try {
      const res = await fetch('/api/news?admin=true&limit=100');
      const data = await res.json();
      setNews(data.news || []);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  }

  async function fetchCategories() {
    try {
      const res = await fetch('/api/categories');
      const data = await res.json();
      setCategories(data.categories || []);
    } catch (error) {
      console.error('Error:', error);
    }
  }

  function handleTitleChange(title: string) {
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9ğüşıöçĞÜŞİÖÇ\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .substring(0, 80);
    setForm(prev => ({ ...prev, title, slug }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    try {
      const url = editingId ? `/api/news/${editingId}` : '/api/news';
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          source: form.source || null,
          sourceUrl: form.sourceUrl || null,
          imageUrl: form.imageUrl || null,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(editingId ? 'Haber güncellendi' : 'Haber oluşturuldu');
        setDialogOpen(false);
        setEditingId(null);
        setForm(emptyForm);
        fetchNews();
      } else {
        toast.error(data.error || 'Hata oluştu');
      }
    } catch {
      toast.error('Bağlantı hatası');
    }
  }

  function handleEdit(item: NewsItem) {
    setEditingId(item.id);
    setForm({
      title: item.title,
      slug: item.slug,
      summary: item.summary,
      content: item.content,
      source: item.source || '',
      sourceUrl: item.sourceUrl || '',
      imageUrl: item.imageUrl || '',
      categoryId: item.categoryId,
      isPublished: item.isPublished,
      isFeatured: item.isFeatured,
    });
    setDialogOpen(true);
  }

  async function handleDelete(id: string) {
    if (!confirm('Bu haberi silmek istediğinize emin misiniz?')) return;

    try {
      const res = await fetch(`/api/news/${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Haber silindi');
        fetchNews();
      }
    } catch {
      toast.error('Silme hatası');
    }
  }

  async function handleTogglePublish(id: string) {
    try {
      const res = await fetch(`/api/news/${id}/publish`, { method: 'POST' });
      if (res.ok) {
        toast.success('Yayın durumu değiştirildi');
        fetchNews();
      }
    } catch {
      toast.error('Hata');
    }
  }

  async function handleToggleFeature(id: string) {
    try {
      const res = await fetch(`/api/news/${id}/feature`, { method: 'POST' });
      if (res.ok) {
        toast.success('Öne çıkma durumu değiştirildi');
        fetchNews();
      }
    } catch {
      toast.error('Hata');
    }
  }

  async function handleCollect() {
    setCollecting(true);
    try {
      const res = await fetch('/api/collect', { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        toast.success(`${data.collected} yeni haber toplandı!`);
        fetchNews();
      } else {
        toast.error(data.error || 'Toplama hatası');
      }
    } catch {
      toast.error('Bağlantı hatası');
    } finally {
      setCollecting(false);
    }
  }

  const filteredNews = news.filter(n =>
    n.title.toLowerCase().includes(search.toLowerCase()) ||
    n.summary.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Haber Yönetimi</h1>
          <p className="text-sm text-muted-foreground">Haberleri oluşturun, düzenleyin ve yönetin</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleCollect} disabled={collecting} variant="outline">
            {collecting ? (
              <span className="flex items-center gap-2"><RefreshCw className="h-4 w-4 animate-spin" /> Toplanıyor...</span>
            ) : (
              <span className="flex items-center gap-2"><Zap className="h-4 w-4" /> AI Topla</span>
            )}
          </Button>
          <Dialog open={dialogOpen} onOpenChange={(open) => {
            setDialogOpen(open);
            if (!open) { setEditingId(null); setForm(emptyForm); }
          }}>
            <DialogTrigger asChild>
              <Button className="flex items-center gap-2">
                <Plus className="h-4 w-4" /> Yeni Haber
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingId ? 'Haberi Düzenle' : 'Yeni Haber Oluştur'}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Başlık</Label>
                    <Input value={form.title} onChange={e => handleTitleChange(e.target.value)} required />
                  </div>
                  <div className="space-y-2">
                    <Label>Slug</Label>
                    <Input value={form.slug} onChange={e => setForm(prev => ({ ...prev, slug: e.target.value }))} required />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Özet</Label>
                  <Textarea value={form.summary} onChange={e => setForm(prev => ({ ...prev, summary: e.target.value }))} rows={2} required />
                </div>
                <div className="space-y-2">
                  <Label>İçerik</Label>
                  <Textarea value={form.content} onChange={e => setForm(prev => ({ ...prev, content: e.target.value }))} rows={10} required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Kategori</Label>
                    <Select value={form.categoryId} onValueChange={v => setForm(prev => ({ ...prev, categoryId: v }))}>
                      <SelectTrigger><SelectValue placeholder="Kategori seçin" /></SelectTrigger>
                      <SelectContent>
                        {categories.map(cat => (
                          <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Görsel URL</Label>
                    <Input value={form.imageUrl} onChange={e => setForm(prev => ({ ...prev, imageUrl: e.target.value }))} placeholder="https://..." />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Kaynak</Label>
                    <Input value={form.source} onChange={e => setForm(prev => ({ ...prev, source: e.target.value }))} />
                  </div>
                  <div className="space-y-2">
                    <Label>Kaynak URL</Label>
                    <Input value={form.sourceUrl} onChange={e => setForm(prev => ({ ...prev, sourceUrl: e.target.value }))} />
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2">
                    <Switch checked={form.isPublished} onCheckedChange={v => setForm(prev => ({ ...prev, isPublished: v }))} />
                    <Label>Yayınla</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch checked={form.isFeatured} onCheckedChange={v => setForm(prev => ({ ...prev, isFeatured: v }))} />
                    <Label>Öne Çıkan</Label>
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>İptal</Button>
                  <Button type="submit">{editingId ? 'Güncelle' : 'Oluştur'}</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Haber ara..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* News List */}
      <div className="space-y-2">
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-16 bg-muted rounded-lg animate-pulse" />
          ))
        ) : filteredNews.length > 0 ? (
          filteredNews.map((item) => (
            <div key={item.id} className="flex items-center justify-between p-4 rounded-lg border bg-card hover:shadow-sm transition-shadow">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.category.color || '#3b82f6' }} />
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{item.title}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-muted-foreground">{item.category.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(item.createdAt).toLocaleDateString('tr-TR')}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {item.isFeatured && (
                  <Badge variant="secondary" className="text-[10px] mr-1">
                    <Star className="h-3 w-3 mr-0.5 text-yellow-500" /> Öne Çıkan
                  </Badge>
                )}
                <Badge variant={item.isPublished ? 'default' : 'secondary'} className="text-[10px]">
                  {item.isPublished ? 'Yayında' : 'Taslak'}
                </Badge>
                <Button size="icon" variant="ghost" onClick={() => handleTogglePublish(item.id)} title={item.isPublished ? 'Gizle' : 'Yayınla'}>
                  {item.isPublished ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
                <Button size="icon" variant="ghost" onClick={() => handleToggleFeature(item.id)} title="Öne Çıkar">
                  <Star className={`h-4 w-4 ${item.isFeatured ? 'text-yellow-500 fill-yellow-500' : ''}`} />
                </Button>
                <Button size="icon" variant="ghost" onClick={() => handleEdit(item)} title="Düzenle">
                  <Edit className="h-4 w-4" />
                </Button>
                <Button size="icon" variant="ghost" onClick={() => handleDelete(item.id)} title="Sil" className="hover:text-red-600">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))
        ) : (
          <p className="text-center py-8 text-muted-foreground">Haber bulunamadı</p>
        )}
      </div>
    </div>
  );
}
