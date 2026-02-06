'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/Card';
import { IndustryCard } from '@/components/investment/IndustryCard';
import { IndustryCardSkeleton } from '@/components/ui/Skeleton';
import {
  TrendingUp,
  TrendingDown,
  Minus,
  BarChart2,
  Sparkles,
  Clock
} from 'lucide-react';
import type { IndustrySummary } from '@/types';

const MOCK_INDUSTRIES: IndustrySummary[] = [
  {
    industry: 'semiconductor',
    industry_kr: '반도체',
    signal: 'positive',
    signal_reason: '호재 뉴스 85%',
    news_count: 12,
    trend: 'up',
    headline: '반도체 최호황기 … D램 값 폭등'
  },
  {
    industry: 'battery',
    industry_kr: '이차전지',
    signal: 'negative',
    signal_reason: '악재 뉴스 72%',
    news_count: 15,
    trend: 'down',
    headline: '이차전지 악재… 연이은 공급 계약 해지'
  },
  {
    industry: 'bio',
    industry_kr: '바이오',
    signal: 'positive',
    signal_reason: '호재 뉴스 67%',
    news_count: 8,
    trend: 'up',
    headline: '바이오 신약 FDA 승인 속보'
  },
  {
    industry: 'construction',
    industry_kr: '건설',
    signal: 'neutral',
    signal_reason: '중립 뉴스 55%',
    news_count: 10,
    trend: 'stable',
    headline: '서울 아파트 매매가 3개월 연속 상승'
  },
  {
    industry: 'auto',
    industry_kr: '자동차',
    signal: 'neutral',
    signal_reason: '중립 뉴스 50%',
    news_count: 9,
    trend: 'stable',
    headline: '전기차 보조금 2025년부터 차등 적용'
  }
];

export default function InvestmentPage() {
  const [industries, setIndustries] = useState<IndustrySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatedAt, setUpdatedAt] = useState('');

  useEffect(() => {
    const fetchIndustries = async () => {
      try {
        const response = await fetch('http://localhost:8000/api/investment/industries');
        if (response.ok) {
          const data = await response.json();
          setIndustries(data.data?.industries || MOCK_INDUSTRIES);
          setUpdatedAt(data.data?.updated_at || new Date().toISOString());
        } else {
          setIndustries(MOCK_INDUSTRIES);
          setUpdatedAt(new Date().toISOString());
        }
      } catch (error) {
        setIndustries(MOCK_INDUSTRIES);
        setUpdatedAt(new Date().toISOString());
      } finally {
        setLoading(false);
      }
    };

    fetchIndustries();
  }, []);

  const positiveCount = industries.filter(i => i.signal === 'positive').length;
  const negativeCount = industries.filter(i => i.signal === 'negative').length;
  const neutralCount = industries.filter(i => i.signal === 'neutral').length;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-ai-purple-600 via-blue-600 to-indigo-600">
        <div className="container mx-auto px-4 py-12">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <BarChart2 className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">투자 인사이트</h1>
              <p className="text-white/80">AI가 분석한 산업별 뉴스 시그널</p>
            </div>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="bg-white/10 backdrop-blur-sm border-white/20">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-green-300" />
                </div>
                <div>
                  <p className="text-white/70 text-sm">긍정 시그널</p>
                  <p className="text-2xl font-bold text-white">{positiveCount}개 산업</p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white/10 backdrop-blur-sm border-white/20">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-red-500/20 flex items-center justify-center">
                  <TrendingDown className="w-6 h-6 text-red-300" />
                </div>
                <div>
                  <p className="text-white/70 text-sm">부정 시그널</p>
                  <p className="text-2xl font-bold text-white">{negativeCount}개 산업</p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white/10 backdrop-blur-sm border-white/20">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gray-500/20 flex items-center justify-center">
                  <Minus className="w-6 h-6 text-gray-300" />
                </div>
                <div>
                  <p className="text-white/70 text-sm">중립 시그널</p>
                  <p className="text-2xl font-bold text-white">{neutralCount}개 산업</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        {/* AI Summary */}
        <Card className="mb-8 bg-gradient-to-r from-ai-purple-50 to-blue-50 border-ai-purple-200">
          <CardContent className="p-5">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-ai-purple-500 to-blue-500 flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="font-semibold text-slate-900">AI 시장 분석</h3>
                  <div className="flex items-center gap-1 text-xs text-slate-500">
                    <Clock className="w-3 h-3" />
                    방금 업데이트
                  </div>
                </div>
                <p className="text-sm text-slate-600">
                  현재 <strong className="text-green-600">반도체</strong>와{' '}
                  <strong className="text-green-600">바이오</strong> 업종이 강세를 보이고 있습니다.
                  AI 서버 수요 증가와 FDA 승인 뉴스가 긍정적 영향을 미치고 있습니다.
                  반면 <strong className="text-red-600">이차전지</strong> 업종은
                  공급 계약 해지 이슈로 부정적 시그널이 나타나고 있어 주의가 필요합니다.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Industries Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            <>
              <IndustryCardSkeleton />
              <IndustryCardSkeleton />
              <IndustryCardSkeleton />
              <IndustryCardSkeleton />
              <IndustryCardSkeleton />
            </>
          ) : (
            industries.map((industry) => (
              <IndustryCard key={industry.industry} industry={industry} />
            ))
          )}
        </div>

        {/* Disclaimer */}
        <div className="mt-12 p-4 bg-slate-100 rounded-lg">
          <p className="text-xs text-slate-500 text-center">
            본 분석은 뉴스 기반 AI 분석 결과이며, 투자 권유가 아닙니다.
            투자 결정은 본인의 판단과 책임 하에 이루어져야 합니다.
          </p>
        </div>
      </div>
    </div>
  );
}
