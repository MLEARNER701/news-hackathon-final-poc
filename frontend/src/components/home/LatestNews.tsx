'use client';

import Link from 'next/link';
import { NewsCard } from '@/components/news/NewsCard';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { Zap, ChevronRight } from 'lucide-react';
import type { News } from '@/types';

interface LatestNewsProps {
  news: News[];
  loading: boolean;
}

export function LatestNews({ news, loading }: LatestNewsProps) {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-mk-red-100 to-mk-red-50 flex items-center justify-center">
            <Zap className="w-5 h-5 text-mk-red-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">최신 뉴스</h2>
            <p className="text-sm text-slate-500">AI가 선별한 주요 뉴스</p>
          </div>
        </div>
        <Link href="/feed" className="flex items-center gap-1 text-sm text-ai-purple-600 hover:text-ai-purple-700 font-medium">
          전체 보기 <ChevronRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="space-y-4">
        {loading ? (
          <>
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </>
        ) : (
          news.map((item) => (
            <NewsCard key={item.id} news={item} />
          ))
        )}
      </div>
    </div>
  );
}
