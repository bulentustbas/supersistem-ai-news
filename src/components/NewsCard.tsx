import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Calendar, ExternalLink } from 'lucide-react';

interface NewsCardProps {
  news: {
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
  };
  featured?: boolean;
}

export default function NewsCard({ news, featured = false }: NewsCardProps) {
  const categoryColor = news.category.color || '#3b82f6';

  if (featured) {
    return (
      <Link href={`/haber/${news.slug}`} className="group block">
        <article className="relative overflow-hidden rounded-xl border bg-card transition-all hover:shadow-lg">
          <div className="grid md:grid-cols-2 gap-0">
            {news.imageUrl && (
              <div className="aspect-[16/10] md:aspect-auto overflow-hidden">
                <img
                  src={news.imageUrl}
                  alt={news.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
            )}
            <div className="p-6 md:p-8 flex flex-col justify-center">
              <Badge
                className="w-fit mb-3 text-white text-xs"
                style={{ backgroundColor: categoryColor }}
              >
                {news.category.name}
              </Badge>
              <h2 className="text-xl md:text-2xl font-bold mb-3 group-hover:text-blue-600 transition-colors line-clamp-3">
                {news.title}
              </h2>
              <p className="text-muted-foreground text-sm line-clamp-3 mb-4">
                {news.summary}
              </p>
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {new Date(news.createdAt).toLocaleDateString('tr-TR')}
                </span>
                {news.source && (
                  <span className="flex items-center gap-1">
                    <ExternalLink className="h-3 w-3" />
                    {news.source}
                  </span>
                )}
              </div>
            </div>
          </div>
        </article>
      </Link>
    );
  }

  return (
    <Link href={`/haber/${news.slug}`} className="group block">
      <article className="overflow-hidden rounded-xl border bg-card transition-all hover:shadow-lg h-full flex flex-col">
        {news.imageUrl && (
          <div className="aspect-[16/9] overflow-hidden">
            <img
              src={news.imageUrl}
              alt={news.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        )}
        {!news.imageUrl && (
          <div className="aspect-[16/9] bg-gradient-to-br from-blue-500/10 to-purple-500/10 flex items-center justify-center">
            <span className="text-4xl font-bold text-blue-600/20">AI</span>
          </div>
        )}
        <div className="p-4 flex flex-col flex-1">
          <Badge
            className="w-fit mb-2 text-white text-[10px]"
            style={{ backgroundColor: categoryColor }}
          >
            {news.category.name}
          </Badge>
          <h3 className="font-semibold text-sm mb-2 group-hover:text-blue-600 transition-colors line-clamp-2">
            {news.title}
          </h3>
          <p className="text-muted-foreground text-xs line-clamp-2 flex-1">
            {news.summary}
          </p>
          <div className="flex items-center gap-3 mt-3 text-[10px] text-muted-foreground">
            <span>{new Date(news.createdAt).toLocaleDateString('tr-TR')}</span>
            {news.source && <span>{news.source}</span>}
          </div>
        </div>
      </article>
    </Link>
  );
}
