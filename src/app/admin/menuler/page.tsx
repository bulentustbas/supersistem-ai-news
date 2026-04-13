'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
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
import { Plus, Edit, Trash2, GripVertical, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';

interface SubMenu {
  id: string;
  title: string;
  slug: string;
  url: string | null;
  order: number;
  isActive: boolean;
  parentId: string | null;
}

interface MenuItem {
  id: string;
  title: string;
  slug: string;
  url: string | null;
  order: number;
  isActive: boolean;
  parentId: string | null;
  children: SubMenu[];
}

const emptyForm = {
  title: '',
  slug: '',
  url: '',
  parentId: 'none',
  isActive: true,
};

export default function AdminMenusPage() {
  const [menus, setMenus] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    fetchMenus();
  }, []);

  async function fetchMenus() {
    try {
      const res = await fetch('/api/menus');
      const data = await res.json();
      setMenus(data.menus || []);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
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
      const payload = {
        title: form.title,
        slug: form.slug,
        url: form.url || null,
        parentId: form.parentId === 'none' ? null : form.parentId,
        isActive: form.isActive,
      };

      const url = editingId ? `/api/menus/${editingId}` : '/api/menus';
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(editingId ? 'Menü güncellendi' : 'Menü oluşturuldu');
        setDialogOpen(false);
        setEditingId(null);
        setForm(emptyForm);
        fetchMenus();
      } else {
        toast.error(data.error || 'Hata oluştu');
      }
    } catch {
      toast.error('Bağlantı hatası');
    }
  }

  function handleEdit(menu: MenuItem | SubMenu) {
    setEditingId(menu.id);
    setForm({
      title: menu.title,
      slug: menu.slug,
      url: menu.url || '',
      parentId: menu.parentId || 'none',
      isActive: menu.isActive,
    });
    setDialogOpen(true);
  }

  async function handleDelete(id: string) {
    if (!confirm('Bu menüyü silmek istediğinize emin misiniz? Alt menüler de silinecektir.')) return;

    try {
      const res = await fetch(`/api/menus/${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Menü silindi');
        fetchMenus();
      }
    } catch {
      toast.error('Silme hatası');
    }
  }

  async function handleToggleActive(id: string, isActive: boolean) {
    try {
      const res = await fetch(`/api/menus/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !isActive }),
      });
      if (res.ok) {
        toast.success('Durum değiştirildi');
        fetchMenus();
      }
    } catch {
      toast.error('Hata');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Menü Yönetimi</h1>
          <p className="text-sm text-muted-foreground">Ana menü ve alt menüleri özelleştirin</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) { setEditingId(null); setForm(emptyForm); }
        }}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus className="h-4 w-4" /> Yeni Menü
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingId ? 'Menüyü Düzenle' : 'Yeni Menü Oluştur'}</DialogTitle>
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
                <Label>URL</Label>
                <Input value={form.url} onChange={e => setForm(prev => ({ ...prev, url: e.target.value }))} placeholder="/ veya /kategori/yapay-zeka" />
              </div>
              <div className="space-y-2">
                <Label>Üst Menü</Label>
                <Select value={form.parentId} onValueChange={v => setForm(prev => ({ ...prev, parentId: v }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Üst menü seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Ana Menü (Üst seviye)</SelectItem>
                    {menus.map(menu => (
                      <SelectItem key={menu.id} value={menu.id}>{menu.title}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2">
                <Switch checked={form.isActive} onCheckedChange={v => setForm(prev => ({ ...prev, isActive: v }))} />
                <Label>Aktif</Label>
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>İptal</Button>
                <Button type="submit">{editingId ? 'Güncelle' : 'Oluştur'}</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Menu Tree */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Menü Yapısı</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-12 bg-muted rounded animate-pulse" />
              ))}
            </div>
          ) : menus.length > 0 ? (
            <div className="space-y-1">
              {menus.map((menu) => (
                <div key={menu.id}>
                  {/* Parent Menu */}
                  <div className="flex items-center justify-between p-3 rounded-lg border bg-card hover:shadow-sm transition-shadow">
                    <div className="flex items-center gap-3">
                      <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />
                      <span className="text-sm font-medium">{menu.title}</span>
                      <span className="text-xs text-muted-foreground">/{menu.slug}</span>
                      {menu.url && <span className="text-xs text-blue-600">{menu.url}</span>}
                      <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                        menu.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                      }`}>
                        {menu.isActive ? 'Aktif' : 'Pasif'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button size="icon" variant="ghost" onClick={() => handleToggleActive(menu.id, menu.isActive)}>
                        <Switch checked={menu.isActive} className="scale-75" />
                      </Button>
                      <Button size="icon" variant="ghost" onClick={() => handleEdit(menu)} title="Düzenle">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button size="icon" variant="ghost" onClick={() => handleDelete(menu.id)} title="Sil" className="hover:text-red-600">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Children */}
                  {menu.children?.length > 0 && (
                    <div className="ml-8 mt-1 space-y-1">
                      {menu.children.map((child) => (
                        <div key={child.id} className="flex items-center justify-between p-3 rounded-lg border bg-muted/50 hover:shadow-sm transition-shadow">
                          <div className="flex items-center gap-3">
                            <ChevronRight className="h-3 w-3 text-muted-foreground" />
                            <span className="text-sm">{child.title}</span>
                            <span className="text-xs text-muted-foreground">/{child.slug}</span>
                            {child.url && <span className="text-xs text-blue-600">{child.url}</span>}
                            <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                              child.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                            }`}>
                              {child.isActive ? 'Aktif' : 'Pasif'}
                            </span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Button size="icon" variant="ghost" onClick={() => handleToggleActive(child.id, child.isActive)}>
                              <Switch checked={child.isActive} className="scale-75" />
                            </Button>
                            <Button size="icon" variant="ghost" onClick={() => handleEdit(child)} title="Düzenle">
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button size="icon" variant="ghost" onClick={() => handleDelete(child.id)} title="Sil" className="hover:text-red-600">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center py-8 text-muted-foreground">Henüz menü oluşturulmamış</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
