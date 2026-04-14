import Link from 'next/link';
import { Brain } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t bg-muted/30">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div className="space-y-3">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 text-white">
                <Brain className="h-4 w-4" />
              </div>
              <span className="text-lg font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Supersistem
              </span>
            </Link>
            <p className="text-sm text-muted-foreground max-w-xs">
              Yapay zeka dünyasındaki en güncel haberler, gelişmeler ve analizler. AI teknolojilerini takip edin.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold">Hızlı Bağlantılar</h4>
            <div className="flex flex-col gap-2">
              <Link href="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Ana Sayfa</Link>
              <Link href="/kategori/yapay-zeka" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Yapay Zeka</Link>
              <Link href="/kategori/uretken-ai" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Üretken AI</Link>
              <Link href="/kategori/robotik" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Robotik</Link>
            </div>
          </div>

          {/* About */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold">Hakkımızda</h4>
            <p className="text-sm text-muted-foreground">
              Supersistem, yapay zeka ve teknoloji alanındaki en güncel gelişmeleri takip eden ve okuyucularına sunan bir haber platformudur.
            </p>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} Supersistem. Tüm hakları saklıdır.
          </p>
          <Link href="/admin/login" className="text-xs text-muted-foreground/50 hover:text-muted-foreground transition-colors">
            Yönetim Paneli
          </Link>
        </div>
      </div>
    </footer>
  );
}
