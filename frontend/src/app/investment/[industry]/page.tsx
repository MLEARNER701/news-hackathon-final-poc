'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge, SignalBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ArticleSkeleton } from '@/components/ui/Skeleton';
import {
  ArrowLeft,
  BarChart2,
  TrendingUp,
  TrendingDown,
  Minus,
  ExternalLink,
  Newspaper,
  Sparkles,
  PieChart
} from 'lucide-react';
import type { IndustryDetail, ETFInfo, News } from '@/types';

const MOCK_INDUSTRY_DETAIL: IndustryDetail = {
  industry: 'semiconductor',
  industry_kr: '반도체',
  signal: 'positive',
  ai_summary: '2024년 4분기부터 반도체 업황이 급격히 개선되고 있습니다. AI 서버용 HBM 수요가 폭발적으로 증가하면서 D램과 낸드 가격이 3개월 연속 상승하고 있습니다. SK하이닉스와 삼성전자가 HBM4 수주 경쟁에 돌입하면서 업종 전반에 긍정적 기대감이 형성되고 있습니다.',
  key_points: [
    'AI 서버용 HBM 수요 급증',
    'D램/낸드 가격 3개월 연속 상승',
    '엔비디아 HBM4 수요 전망 긍정적',
    'SK하이닉스·삼성전자 수주 경쟁 본격화'
  ],
  news_timeline: [
    {
      date: '2025-01-15',
      news: [
        { id: 'news_007', title: 'HBM4 수요 폭발적 증가 전망…삼성-SK 수주 경쟁', published_at: '2025-01-15T10:00:00Z', source: '매일경제', category: '산업', keywords: [], url: '#', content: '', is_latest_in_chain: true }
      ]
    },
    {
      date: '2025-01-10',
      news: [
        { id: 'news_004', title: '반도체 최호황기 … D램 값 폭등으로 SK하이닉스·삼성전자 연일 신고가', published_at: '2025-01-10T09:30:00Z', source: '매일경제', category: '산업', keywords: [], url: '#', content: '', is_latest_in_chain: false }
      ]
    }
  ],
  related_etfs: [
    { name: 'KODEX AI반도체핵심장비', ticker: '471290', signal: 'positive', return_1m: '+12.5%', top_holdings: ['SK하이닉스', '삼성전자', '한미반도체'], info_url: 'https://finance.naver.com/item/main.naver?code=471290' },
    { name: 'TIGER 반도체', ticker: '091160', signal: 'positive', return_1m: '+8.3%', top_holdings: ['삼성전자', 'SK하이닉스', 'DB하이텍'], info_url: 'https://finance.naver.com/item/main.naver?code=091160' }
  ],
  sentiment_stats: { positive: 10, negative: 1, neutral: 1 }
};

export default function IndustryDetailPage() {
  const params = useParams();
  const industryId = params.industry as string;

  const [industry, setIndustry] = useState<IndustryDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchIndustry = async () => {
      try {
        const response = await fetch(`http://localhost:8000/api/investment/industry/${industryId}`);
        if (response.ok) {
          const data = await response.json();
          setIndustry(data.data || MOCK_INDUSTRY_DETAIL);
        } else {
          setIndustry(MOCK_INDUSTRY_DETAIL);
        }
      } catch (error) {
        setIndustry(MOCK_INDUSTRY_DETAIL);
      } finally {
        setLoading(false);
      }
    };

    fetchIndustry();
  }, [industryId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="container mx-auto px-4 py-8">
          <ArticleSkeleton />
        </div>
      </div>
    );
  }

  if (!industry) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <BarChart2 className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500">산업 정보를 찾을 수 없습니다</p>
          <Link href="/investment">
            <Button variant="outline" className="mt-4">
              목록으로 돌아가기
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const signalConfig = {
    positive: { bg: 'from-green-500 to-emerald-600', icon: TrendingUp },
    negative: { bg: 'from-red-500 to-rose-600', icon: TrendingDown },
    neutral: { bg: 'from-gray-500 to-slate-600', icon: Minus },
  };

  const config = signalConfig[industry.signal];
  const SignalIcon = config.icon;

  const total = industry.sentiment_stats.positive + industry.sentiment_stats.negative + industry.sentiment_stats.neutral;
  const positivePercent = total > 0 ? Math.round((industry.sentiment_stats.positive / total) * 100) : 0;
  const negativePercent = total > 0 ? Math.round((industry.sentiment_stats.negative / total) * 100) : 0;
  const neutralPercent = total > 0 ? Math.round((industry.sentiment_stats.neutral / total) * 100) : 0;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className={`bg-gradient-to-r ${config.bg}`}>
        <div className="container mx-auto px-4 py-8">
          <Link href="/investment" className="inline-flex items-center gap-2 text-white/80 hover:text-white mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            투자 인사이트로
          </Link>

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <SignalIcon className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">{industry.industry_kr}</h1>
                <SignalBadge signal={industry.signal} className="mt-2 bg-white/20 border-white/30 text-white" />
              </div>
            </div>

            {/* Sentiment Stats */}
            <Card className="bg-white/10 backdrop-blur-sm border-white/20">
              <CardContent className="p-4">
                <p className="text-white/70 text-sm mb-2">뉴스 감성 분석</p>
                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-green-300">{positivePercent}%</p>
                    <p className="text-xs text-white/60">긍정</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-red-300">{negativePercent}%</p>
                    <p className="text-xs text-white/60">부정</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-gray-300">{neutralPercent}%</p>
                    <p className="text-xs text-white/60">중립</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* AI Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-ai-purple-600" />
                  AI 분석 요약
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600 leading-relaxed mb-6">{industry.ai_summary}</p>

                <h4 className="font-semibold text-slate-900 mb-3">핵심 포인트</h4>
                <ul className="space-y-2">
                  {industry.key_points.map((point, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <div className="w-5 h-5 rounded-full bg-ai-purple-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-xs font-medium text-ai-purple-600">{idx + 1}</span>
                      </div>
                      <span className="text-slate-600">{point}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* News Timeline */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Newspaper className="w-5 h-5 text-ai-purple-600" />
                  뉴스 타임라인
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {industry.news_timeline.map((day, idx) => (
                    <div key={idx}>
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-3 h-3 rounded-full bg-ai-purple-500" />
                        <span className="font-medium text-slate-900">{day.date}</span>
                      </div>
                      <div className="ml-5 pl-4 border-l-2 border-slate-200 space-y-3">
                        {day.news.map((news: News) => (
                          <div key={news.id} className="p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                            <h4 className="font-medium text-slate-900 mb-1">{news.title}</h4>
                            <div className="flex items-center gap-2 text-xs text-slate-500">
                              <span>{news.source}</span>
                              {news.is_latest_in_chain && (
                                <Badge variant="ai" size="sm">최신</Badge>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar - ETFs */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="w-5 h-5 text-ai-purple-600" />
                  관련 ETF
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {industry.related_etfs.map((etf, idx) => (
                  <div key={idx} className="p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium text-slate-900">{etf.name}</h4>
                      {etf.return_1m && (
                        <span className={`text-sm font-medium ${
                          etf.return_1m.startsWith('+') ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {etf.return_1m}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mb-2">티커: {etf.ticker}</p>
                    <div className="flex flex-wrap gap-1 mb-3">
                      {etf.top_holdings.slice(0, 3).map((holding, i) => (
                        <Badge key={i} variant="default" size="sm">{holding}</Badge>
                      ))}
                    </div>
                    {etf.info_url && (
                      <a
                        href={etf.info_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-ai-purple-600 hover:text-ai-purple-700"
                      >
                        상세 정보 <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Disclaimer */}
            <Card className="bg-amber-50 border-amber-200">
              <CardContent className="p-4">
                <p className="text-xs text-amber-700">
                  <strong>투자 유의사항:</strong> 본 정보는 뉴스 기반 AI 분석 결과이며,
                  투자 조언이 아닙니다. 투자 결정은 본인의 판단과 책임 하에 이루어져야 합니다.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
