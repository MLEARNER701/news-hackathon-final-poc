'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { NewsCard } from '@/components/news/NewsCard';
import { CardSkeleton } from '@/components/ui/Skeleton';
import {
  Sparkles,
  Filter,
  TrendingUp,
  Clock,
  Newspaper,
  Tag
} from 'lucide-react';
import type { News } from '@/types';

const CATEGORIES = ['전체', '정책', '산업', '부동산', '마켓', '경제'];
const MOCK_NEWS: News[] = [
  {
    id: 'news_001',
    title: '청년 월세 지원금 월 30만원 유지...소득 기준은 완화',
    content: '정부가 2024년 청년 월세 지원 사업을 발표했다.',
    summary: '2024년 청년 월세 지원금 월 30만원 유지, 소득 기준 중위소득 70%로 완화',
    published_at: '2024-01-15T09:00:00Z',
    source: '매일경제',
    category: '정책',
    keywords: ['청년', '월세', '지원금'],
    url: '#',
    is_latest_in_chain: false,
    sentiment: 'positive'
  },
  {
    id: 'news_004',
    title: '반도체 최호황기 … D램 값 폭등으로 SK하이닉스·삼성전자 연일 신고가',
    content: 'AI 서버 수요 급증으로 D램 가격이 3개월 연속 상승하고 있다.',
    summary: 'AI 수요로 D램 가격 폭등, 반도체 업종 최호황기 진입',
    published_at: '2025-01-10T09:30:00Z',
    source: '매일경제',
    category: '산업',
    keywords: ['반도체', 'D램', 'SK하이닉스'],
    url: '#',
    industry: 'semiconductor',
    is_latest_in_chain: true,
    sentiment: 'positive'
  },
  {
    id: 'news_005',
    title: '이차전지 악재… 연이은 공급 계약 해지',
    content: '국내 이차전지 업체들의 공급 계약 해지가 잇따르고 있다.',
    summary: '이차전지 업계 공급 계약 해지 잇따라, 전기차 수요 둔화 영향',
    published_at: '2025-01-12T11:00:00Z',
    source: '매일경제',
    category: '산업',
    keywords: ['이차전지', '배터리', '전기차'],
    url: '#',
    industry: 'battery',
    is_latest_in_chain: true,
    sentiment: 'negative'
  },
  {
    id: 'news_008',
    title: '서울 아파트 매매가 3개월 연속 상승…강남 주도',
    content: '서울 아파트 매매가격이 3개월 연속 상승세를 보이고 있다.',
    summary: '서울 아파트값 3개월 연속 상승, 강남 재건축 주도',
    published_at: '2025-01-14T07:30:00Z',
    source: '매일경제',
    category: '부동산',
    keywords: ['아파트', '서울', '부동산'],
    url: '#',
    industry: 'construction',
    is_latest_in_chain: true,
    sentiment: 'neutral'
  },
  {
    id: 'news_009',
    title: '바이오 신약 FDA 승인 속보…한미약품 주가 급등',
    content: '한미약품이 개발 중인 당뇨병 신약이 FDA 승인을 획득했다.',
    summary: '한미약품 당뇨 신약 FDA 승인, 주가 15% 급등',
    published_at: '2025-01-16T15:00:00Z',
    source: '매일경제',
    category: '산업',
    keywords: ['바이오', '신약', 'FDA'],
    url: '#',
    industry: 'bio',
    is_latest_in_chain: true,
    sentiment: 'positive'
  }
];

export default function FeedPage() {
  const [news, setNews] = useState<News[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('전체');
  const [sortBy, setSortBy] = useState<'latest' | 'trending'>('latest');

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const response = await fetch('http://localhost:8000/api/news/search?q=뉴스&limit=20');
        if (response.ok) {
          const data = await response.json();
          setNews(data.data?.news || MOCK_NEWS);
        } else {
          setNews(MOCK_NEWS);
        }
      } catch (error) {
        setNews(MOCK_NEWS);
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
  }, []);

  const filteredNews = news.filter(item =>
    selectedCategory === '전체' || item.category === selectedCategory
  );

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-mk-red-500 via-ai-purple-500 to-blue-500 flex items-center justify-center shadow-ai">
              <Newspaper className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">맞춤 피드</h1>
              <p className="text-slate-500">AI가 분석한 최신 뉴스를 확인하세요</p>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-4">
            {/* Category Filter */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2">
              {CATEGORIES.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                    selectedCategory === category
                      ? 'bg-gradient-to-r from-mk-red-500 to-ai-purple-500 text-white shadow-ai'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>

            {/* Sort */}
            <div className="flex items-center gap-2 ml-auto">
              <button
                onClick={() => setSortBy('latest')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm ${
                  sortBy === 'latest' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                <Clock className="w-4 h-4" />
                최신순
              </button>
              <button
                onClick={() => setSortBy('trending')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm ${
                  sortBy === 'trending' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                <TrendingUp className="w-4 h-4" />
                인기순
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        {/* AI Summary Card */}
        <Card className="mb-8 bg-gradient-to-r from-mk-red-50 via-ai-purple-50 to-blue-50 border-ai-purple-200">
          <CardContent className="p-5">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-mk-red-500 via-ai-purple-500 to-blue-500 flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 mb-1">AI 요약</h3>
                <p className="text-sm text-slate-600">
                  오늘 주요 이슈: <strong>반도체 업종 강세</strong>가 지속되고 있으며,
                  <strong>청년 정책</strong> 관련 새로운 지원 사업이 발표되었습니다.
                  이차전지 업종은 악재 뉴스로 인해 하락세를 보이고 있습니다.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* News Grid */}
        <div className="space-y-4">
          {loading ? (
            <>
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
            </>
          ) : filteredNews.length > 0 ? (
            filteredNews.map((item) => (
              <NewsCard key={item.id} news={item} />
            ))
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <Newspaper className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500">선택한 카테고리에 뉴스가 없습니다</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Load More */}
        <div className="mt-8 text-center">
          <Button variant="outline" size="lg">
            더 보기
          </Button>
        </div>
      </div>
    </div>
  );
}
