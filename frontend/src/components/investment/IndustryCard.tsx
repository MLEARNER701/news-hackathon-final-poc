'use client';

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { SignalBadge } from '@/components/ui/Badge';
import { TrendingUp, TrendingDown, Minus, ChevronRight, BarChart2 } from 'lucide-react';
import type { IndustrySummary } from '@/types';

interface IndustryCardProps {
  industry: IndustrySummary;
}

export function IndustryCard({ industry }: IndustryCardProps) {
  const trendConfig = {
    up: { icon: TrendingUp, color: 'text-green-500', bg: 'bg-green-50' },
    down: { icon: TrendingDown, color: 'text-red-500', bg: 'bg-red-50' },
    stable: { icon: Minus, color: 'text-gray-400', bg: 'bg-gray-50' },
  };

  const signalBorderColor = {
    positive: 'border-l-green-500',
    negative: 'border-l-red-500',
    neutral: 'border-l-gray-400',
  };

  const TrendIcon = trendConfig[industry.trend].icon;

  return (
    <Link href={`/investment/${industry.industry}`}>
      <Card hover className={`border-l-4 ${signalBorderColor[industry.signal]}`}>
        <CardContent className="p-5">
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-lg ${trendConfig[industry.trend].bg} flex items-center justify-center`}>
                <BarChart2 className={`w-5 h-5 ${trendConfig[industry.trend].color}`} />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">{industry.industry_kr}</h3>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <TrendIcon className={`w-3.5 h-3.5 ${trendConfig[industry.trend].color}`} />
                  <span className="text-xs text-slate-500">뉴스 {industry.news_count}건</span>
                </div>
              </div>
            </div>
            <SignalBadge signal={industry.signal} />
          </div>

          {/* Headline */}
          <p className="text-sm text-slate-600 mb-4 line-clamp-2">
            {industry.headline}
          </p>

          {/* Footer */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">{industry.signal_reason}</span>
            <div className="flex items-center gap-1 text-ai-purple-600 text-sm font-medium">
              상세 보기
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
