'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { NewsCard } from '@/components/news/NewsCard';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { newsApi } from '@/lib/api';
import {
  Sparkles,
  TrendingUp,
  Clock,
  Newspaper,
  RefreshCw,
} from 'lucide-react';
import type { News } from '@/types';

const RSS_CATEGORIES = [
  { id: 'all', label: '전체' },
  { id: '경제', label: '경제' },
  { id: '정치', label: '정치' },
  { id: '사회', label: '사회' },
  { id: '증권', label: '증권' },
  { id: '기업경영', label: '기업경영' },
  { id: '부동산', label: '부동산' },
];

const FALLBACK_NEWS: News[] = [
  {
    id: 'mock_001',
    title: '청년 월세 지원금 월 30만원 유지...소득 기준은 완화',
    content: '정부가 2024년 청년 월세 지원 사업을 발표했다.',
    summary: '2024년 청년 월세 지원금 월 30만원 유지, 소득 기준 중위소득 70%로 완화',
    published_at: '2025-01-15T09:00:00Z',
    source: '매일경제',
    category: '경제',
    keywords: ['청년', '월세', '지원금'],
    url: '#',
    is_latest_in_chain: false,
    sentiment: 'positive',
  },
  {
    id: 'mock_002',
    title: '반도체 최호황기 … D램 값 폭등으로 SK하이닉스·삼성전자 연일 신고가',
    content: 'AI 서버 수요 급증으로 D램 가격이 3개월 연속 상승하고 있다.',
    summary: 'AI 수요로 D램 가격 폭등, 반도체 업종 최호황기 진입',
    published_at: '2025-01-10T09:30:00Z',
    source: '매일경제',
    category: '증권',
    keywords: ['반도체', 'D램', 'SK하이닉스'],
    url: '#',
    industry: 'semiconductor',
    is_latest_in_chain: true,
    sentiment: 'positive',
  },
  {
    id: 'mock_003',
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
    sentiment: 'neutral',
  },
];

export default function FeedPage() {
  const [news, setNews] = useState<News[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState<'latest' | 'trending'>('latest');

  const fetchNews = useCallback(async (category: string, isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const categoryParam = category === 'all' ? undefined : category;
      const result = await newsApi.getLiveNews(categoryParam, 30);

      if (result.success && result.data?.news && result.data.news.length > 0) {
        setNews(result.data.news);
      } else {
        setNews(FALLBACK_NEWS);
      }
    } catch {
      setNews(FALLBACK_NEWS);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchNews(selectedCategory);
  }, [selectedCategory, fetchNews]);

  const handleCategoryChange = (categoryId: string) => {
    setSelectedCategory(categoryId);
  };

  const handleRefresh = () => {
    fetchNews(selectedCategory, true);
  };

  const sortedNews = sortBy === 'latest'
    ? [...news].sort((a, b) =>
        new Date(b.published_at).getTime() - new Date(a.published_at).getTime()
      )
    : news;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-mk-red-500 via-ai-purple-500 to-blue-500 flex items-center justify-center shadow-ai">
                <Newspaper className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">뉴스 피드</h1>
                <p className="text-slate-500">매일경제 RSS 실시간 뉴스</p>
              </div>
            </div>

            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 text-sm font-medium transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              새로고침
            </button>
          </div>

          {/* Category Filter Tabs */}
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2 overflow-x-auto pb-2">
              {RSS_CATEGORIES.map((category) => (
                <button
                  key={category.id}
                  onClick={() => handleCategoryChange(category.id)}
                  className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                    selectedCategory === category.id
                      ? 'bg-gradient-to-r from-mk-red-500 to-ai-purple-500 text-white shadow-ai'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {category.label}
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
                <h3 className="font-semibold text-slate-900 mb-1">매경 실시간 뉴스</h3>
                <p className="text-sm text-slate-600">
                  매일경제 RSS 피드에서 실시간으로 수집한 뉴스입니다.
                  {selectedCategory !== 'all' && (
                    <> 현재 <strong>{selectedCategory}</strong> 카테고리를 보고 있습니다.</>
                  )}
                  {news.length > 0 && <> 총 <strong>{news.length}건</strong>의 뉴스가 있습니다.</>}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* News List */}
        <div className="space-y-4">
          {loading ? (
            <>
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
            </>
          ) : sortedNews.length > 0 ? (
            sortedNews.map((item) => (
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
        {!loading && sortedNews.length > 0 && (
          <div className="mt-8 text-center">
            <Button variant="outline" size="lg" onClick={handleRefresh}>
              {refreshing ? '불러오는 중...' : '새로고침'}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
