'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { IndustryCard } from '@/components/investment/IndustryCard';
import { IndustryCardSkeleton } from '@/components/ui/Skeleton';
import { TrendingUp, ArrowRight } from 'lucide-react';
import type { IndustrySummary } from '@/types';

interface InvestmentSignalsProps {
  industries: IndustrySummary[];
  loading: boolean;
}

export function InvestmentSignals({ industries, loading }: InvestmentSignalsProps) {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-ai-purple-100 to-blue-100 flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-ai-purple-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">투자 시그널</h2>
            <p className="text-sm text-slate-500">뉴스 기반 산업 분석</p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {loading ? (
          <>
            <IndustryCardSkeleton />
            <IndustryCardSkeleton />
            <IndustryCardSkeleton />
          </>
        ) : (
          industries.slice(0, 3).map((industry) => (
            <IndustryCard key={industry.industry} industry={industry} />
          ))
        )}
      </div>

      <Link href="/investment">
        <Button variant="outline" className="w-full mt-4">
          전체 산업 보기
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </Link>
    </div>
  );
}
