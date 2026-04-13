'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Save, Clock } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  async function fetchSettings() {
    try {
      const res = await fetch('/api/settings');
      const data = await res.json();
      setSettings(data.settings || {});
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ settings }),
      });

      if (res.ok) {
        toast.success('Ayarlar kaydedildi');
      } else {
        toast.error('Kaydetme hatası');
      }
    } catch {
      toast.error('Bağlantı hatası');
    } finally {
      setSaving(false);
    }
  }

  function updateSetting(key: string, value: string) {
    setSettings(prev => ({ ...prev, [key]: value }));
  }

  const lastCollect = settings.last_collect_time
    ? new Date(settings.last_collect_time).toLocaleString('tr-TR')
    : 'Henüz yapılmadı';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Ayarlar</h1>
        <p className="text-sm text-muted-foreground">Site ayarlarını ve otomatik toplama yapılandırmasını yönetin</p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* General Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Genel Ayarlar</CardTitle>
            <CardDescription>Site temel bilgileri</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Site Başlığı</Label>
                <Input
                  value={settings.site_title || ''}
                  onChange={e => updateSetting('site_title', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Site Açıklaması</Label>
                <Input
                  value={settings.site_description || ''}
                  onChange={e => updateSetting('site_description', e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Auto Collect Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Otomatik Haber Toplama</CardTitle>
            <CardDescription>AI haber otomatik toplama ayarları</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Toplama Aralığı (dakika)</Label>
                <Input
                  type="number"
                  value={settings.auto_collect_interval || '60'}
                  onChange={e => updateSetting('auto_collect_interval', e.target.value)}
                  min="10"
                />
                <p className="text-xs text-muted-foreground">Kaç dakikada bir otomatik haber toplanacağını belirleyin</p>
              </div>
              <div className="space-y-2">
                <Label>Varsayılan Kategori Slug</Label>
                <Input
                  value={settings.default_category_slug || 'yapay-zeka'}
                  onChange={e => updateSetting('default_category_slug', e.target.value)}
                />
                <p className="text-xs text-muted-foreground">Toplanan haberlerin atanacağı varsayılan kategori</p>
              </div>
            </div>

            <Separator />

            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span>Son toplama zamanı: {lastCollect}</span>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" disabled={saving} className="flex items-center gap-2">
            {saving ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Kaydediliyor...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Save className="h-4 w-4" />
                Ayarları Kaydet
              </span>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
