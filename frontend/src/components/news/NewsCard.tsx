'use client';

import { Card, CardContent } from '@/components/ui/Card';
import { Badge, SignalBadge } from '@/components/ui/Badge';
import { getDaysAgo } from '@/lib/utils';
import { Newspaper, ExternalLink, Clock, Tag } from 'lucide-react';
import type { News } from '@/types';

interface NewsCardProps {
  news: News;
  onClick?: () => void;
}

export function NewsCard({ news, onClick }: NewsCardProps) {
  return (
    <Card hover onClick={onClick}>
      <CardContent className="p-5">
        <div className="flex items-start gap-4">
          {/* Icon */}
          <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br from-mk-red-100 to-ai-purple-100 flex items-center justify-center">
            <Newspaper className="w-5 h-5 text-mk-red-600" />
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            {/* Header */}
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="default" size="sm">{news.category}</Badge>
              {news.is_latest_in_chain && (
                <Badge variant="ai" size="sm">최신</Badge>
              )}
              {news.sentiment && (
                <SignalBadge signal={news.sentiment} showIcon={false} />
              )}
            </div>

            {/* Title */}
            <h3 className="font-semibold text-slate-900 mb-2 line-clamp-2 group-hover:text-mk-red-600 transition-colors">
              {news.title}
            </h3>

            {/* Summary */}
            {news.summary && (
              <p className="text-sm text-slate-600 mb-3 line-clamp-2">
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
              <div className="flex items-center gap-1.5">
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
          <a
            href={news.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="flex-shrink-0 w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors"
          >
            <ExternalLink className="w-4 h-4 text-slate-500" />
          </a>
        </div>
      </CardContent>
    </Card>
  );
}
