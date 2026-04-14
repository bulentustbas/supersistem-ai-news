'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Menu, X, ChevronDown, Brain } from 'lucide-react';

interface SubMenu {
  id: string;
  title: string;
  slug: string;
  url: string | null;
  order: number;
  isActive: boolean;
}

interface MenuItem {
  id: string;
  title: string;
  slug: string;
  url: string | null;
  order: number;
  isActive: boolean;
  children: SubMenu[];
}

export default function Navbar() {
  const [menus, setMenus] = useState<MenuItem[]>([]);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/menus')
      .then(res => res.json())
      .then(data => setMenus(data.menus || []))
      .catch(() => {});
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 text-white">
            <Brain className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-bold tracking-tight bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Supersistem
            </span>
            <span className="text-[10px] text-muted-foreground leading-none -mt-0.5">AI Haberleri</span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {menus.map((menu) => (
            <div
              key={menu.id}
              className="relative"
              onMouseEnter={() => menu.children?.length > 0 && setOpenDropdown(menu.id)}
              onMouseLeave={() => setOpenDropdown(null)}
            >
              <Link
                href={menu.url || '/'}
                className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-foreground/80 hover:text-foreground hover:bg-accent rounded-md transition-colors"
              >
                {menu.title}
                {menu.children?.length > 0 && <ChevronDown className="h-3 w-3 opacity-50" />}
              </Link>

              {/* Dropdown */}
              {menu.children?.length > 0 && openDropdown === menu.id && (
                <div className="absolute top-full left-0 w-56 py-2 bg-popover border rounded-lg shadow-lg z-50 animate-in fade-in-0 zoom-in-95">
                  {menu.children.map((child) => (
                    <Link
                      key={child.id}
                      href={child.url || '/'}
                      className="block px-4 py-2 text-sm text-foreground/80 hover:text-foreground hover:bg-accent transition-colors"
                    >
                      {child.title}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>

        {/* Mobile Toggle */}
        <button
          className="md:hidden p-2 hover:bg-accent rounded-md"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Nav */}
      {mobileOpen && (
        <div className="md:hidden border-t bg-background">
          <nav className="container mx-auto px-4 py-4 flex flex-col gap-1">
            {menus.map((menu) => (
              <div key={menu.id}>
                <Link
                  href={menu.url || '/'}
                  className="block px-3 py-2 text-sm font-medium text-foreground/80 hover:text-foreground hover:bg-accent rounded-md"
                  onClick={() => setMobileOpen(false)}
                >
                  {menu.title}
                </Link>
                {menu.children?.map((child) => (
                  <Link
                    key={child.id}
                    href={child.url || '/'}
                    className="block pl-8 pr-3 py-1.5 text-sm text-muted-foreground hover:text-foreground hover:bg-accent rounded-md"
                    onClick={() => setMobileOpen(false)}
                  >
                    {child.title}
                  </Link>
                ))}
              </div>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
