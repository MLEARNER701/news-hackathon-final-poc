'use client';

import { Card, CardContent } from '@/components/ui/Card';
import { Badge, SignalBadge } from '@/components/ui/Badge';
import { getDaysAgo } from '@/lib/utils';
import { ExternalLink, Clock, Tag, ImageIcon } from 'lucide-react';
import type { News } from '@/types';

interface NewsCardProps {
  news: News;
  onClick?: () => void;
}

function NewsThumbnail({ src, alt }: { src?: string; alt: string }) {
  if (!src) {
    return (
      <div className="flex-shrink-0 w-24 h-24 sm:w-28 sm:h-28 rounded-lg bg-gradient-to-br from-slate-100 to-slate-50 flex items-center justify-center">
        <ImageIcon className="w-8 h-8 text-slate-300" />
      </div>
    );
  }

  return (
    <div className="flex-shrink-0 w-24 h-24 sm:w-28 sm:h-28 rounded-lg overflow-hidden bg-slate-100">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        className="w-full h-full object-cover"
        loading="lazy"
        onError={(e) => {
          const target = e.currentTarget;
          target.style.display = 'none';
          const parent = target.parentElement;
          if (parent) {
            parent.classList.add('flex', 'items-center', 'justify-center');
            const placeholder = document.createElement('div');
            placeholder.className = 'text-slate-300';
            placeholder.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>';
            parent.appendChild(placeholder);
          }
        }}
      />
    </div>
  );
}

export function NewsCard({ news, onClick }: NewsCardProps) {
  return (
    <Card hover onClick={onClick}>
      <CardContent className="p-4 sm:p-5">
        <div className="flex items-start gap-4">
          {/* Thumbnail */}
          <NewsThumbnail src={news.image_url} alt={news.title} />

          {/* Content */}
          <div className="flex-1 min-w-0">
            {/* Header badges */}
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <Badge variant="default" size="sm">{news.category}</Badge>
              {news.is_latest_in_chain && (
                <Badge variant="ai" size="sm">최신</Badge>
              )}
              {news.sentiment && (
                <SignalBadge signal={news.sentiment} showIcon={false} />
              )}
            </div>

            {/* Title */}
            <h3 className="font-semibold text-slate-900 mb-1 line-clamp-2 group-hover:text-mk-red-600 transition-colors text-sm sm:text-base">
              {news.title}
            </h3>

            {/* Summary */}
            {news.summary && (
              <p className="text-xs sm:text-sm text-slate-600 mb-2 line-clamp-2">
                {news.summary}
              </p>
            )}

            {/* Footer */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 text-xs text-slate-500">
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {getDaysAgo(news.published_at)}
                </span>
                <span>{news.source}</span>
              </div>

              {/* Keywords */}
              <div className="hidden sm:flex items-center gap-1.5">
                {news.keywords.slice(0, 2).map((keyword, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 px-2 py-0.5 bg-slate-100 rounded text-xs text-slate-600"
                  >
                    <Tag className="w-3 h-3" />
                    {keyword}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* External Link */}
          {news.url && news.url !== '#' && (
            <a
              href={news.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="flex-shrink-0 w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors"
              aria-label="원문 보기"
            >
              <ExternalLink className="w-4 h-4 text-slate-500" />
            </a>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
