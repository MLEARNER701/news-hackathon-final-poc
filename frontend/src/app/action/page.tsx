'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ActionCard } from '@/components/action/ActionCard';
import { CardSkeleton } from '@/components/ui/Skeleton';
import {
  Target,
  Gift,
  AlertCircle,
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import type { Action } from '@/types';

const MOCK_ACTIONS: Action[] = [
  {
    id: 'action_001',
    title: '청년월세 한시 특별지원',
    description: '청년의 주거비 부담 완화를 위한 월세 지원 사업',
    action_type: '정책 신청',
    benefit_amount: '월 최대 20만원 (12개월)',
    benefit_description: '총 최대 240만원 지원',
    deadline: '2025-02-28',
    deadline_d_day: 41,
    application_url: 'https://www.bokjiro.go.kr/',
    checklist: [],
    required_documents: ['주민등록등본', '소득확인서류', '임대차계약서 사본', '통장 사본'],
    match_score: 0.95,
    match_reasons: ['20대 조건 충족', '월세 조건 충족', '소득 조건 충족'],
    related_news_ids: ['news_001', 'news_002', 'news_003'],
    status: 'deadline_soon'
  },
  {
    id: 'action_002',
    title: '청년도약계좌',
    description: '청년의 자산형성을 위한 정부 지원 적금',
    action_type: '정책 신청',
    benefit_amount: '3년 후 최대 5,000만원',
    benefit_description: '정부 기여금 + 이자 포함',
    deadline: '2025-12-31',
    deadline_d_day: 347,
    application_url: 'https://www.kinfa.or.kr/',
    checklist: [],
    required_documents: ['신분증', '소득증빙서류', '재직증명서'],
    match_score: 0.85,
    match_reasons: ['20대 조건 충족', '직장인 조건 충족'],
    related_news_ids: ['news_006'],
    status: 'available'
  },
  {
    id: 'action_003',
    title: '청년 구직활동지원금',
    description: '미취업 청년의 구직활동 지원',
    action_type: '정책 신청',
    benefit_amount: '월 50만원 (6개월)',
    benefit_description: '총 최대 300만원 지원',
    deadline: '2025-06-30',
    deadline_d_day: 163,
    application_url: 'https://www.work.go.kr/',
    checklist: [],
    required_documents: ['주민등록등본', '구직등록증', '소득증빙서류'],
    match_score: 0.6,
    match_reasons: ['20대 조건 충족'],
    related_news_ids: [],
    status: 'available'
  },
  {
    id: 'action_004',
    title: '전기차 보조금 신청',
    description: '전기차 구매 시 정부 보조금 지원',
    action_type: '정책 신청',
    benefit_amount: '최대 680만원',
    benefit_description: '국산 배터리 차량 추가 지원',
    deadline: '2025-12-31',
    deadline_d_day: 347,
    application_url: 'https://www.ev.or.kr/',
    checklist: [],
    required_documents: ['차량 계약서', '신분증', '통장 사본'],
    match_score: 0.7,
    match_reasons: ['연령 조건 충족'],
    related_news_ids: ['news_010'],
    status: 'available'
  }
];

export default function ActionPage() {
  const [actions, setActions] = useState<Action[]>([]);
  const [totalBenefit, setTotalBenefit] = useState('');
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'deadline_soon' | 'available'>('all');

  useEffect(() => {
    const fetchActions = async () => {
      try {
        const response = await fetch('http://localhost:8000/api/action/recommendations?user_id=user_001');
        if (response.ok) {
          const data = await response.json();
          setActions(data.data?.recommendations || MOCK_ACTIONS);
          setTotalBenefit(data.data?.total_potential_benefit || '약 5천만원 이상');
        } else {
          setActions(MOCK_ACTIONS);
          setTotalBenefit('약 5천만원 이상');
        }
      } catch (error) {
        setActions(MOCK_ACTIONS);
        setTotalBenefit('약 5천만원 이상');
      } finally {
        setLoading(false);
      }
    };

    fetchActions();
  }, []);

  const filteredActions = actions.filter(action => {
    if (filter === 'all') return true;
    return action.status === filter;
  });

  const deadlineSoonCount = actions.filter(a => a.status === 'deadline_soon').length;
  const availableCount = actions.filter(a => a.status === 'available').length;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-mk-red-600 via-ai-purple-600 to-blue-600">
        <div className="container mx-auto px-4 py-12">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <Target className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Action 추천</h1>
              <p className="text-white/80">회원님께 맞는 정책과 혜택을 찾았어요</p>
            </div>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="bg-white/10 backdrop-blur-sm border-white/20">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center">
                  <Gift className="w-6 h-6 text-green-300" />
                </div>
                <div>
                  <p className="text-white/70 text-sm">총 잠재 혜택</p>
                  <p className="text-2xl font-bold text-white">{totalBenefit}</p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white/10 backdrop-blur-sm border-white/20">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-amber-500/20 flex items-center justify-center">
                  <AlertCircle className="w-6 h-6 text-amber-300" />
                </div>
                <div>
                  <p className="text-white/70 text-sm">마감 임박</p>
                  <p className="text-2xl font-bold text-white">{deadlineSoonCount}건</p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white/10 backdrop-blur-sm border-white/20">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6 text-blue-300" />
                </div>
                <div>
                  <p className="text-white/70 text-sm">신청 가능</p>
                  <p className="text-2xl font-bold text-white">{availableCount}건</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              filter === 'all'
                ? 'bg-slate-900 text-white'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            전체 ({actions.length})
          </button>
          <button
            onClick={() => setFilter('deadline_soon')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              filter === 'deadline_soon'
                ? 'bg-amber-500 text-white'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            마감 임박 ({deadlineSoonCount})
          </button>
          <button
            onClick={() => setFilter('available')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              filter === 'available'
                ? 'bg-green-500 text-white'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            신청 가능 ({availableCount})
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 pb-12">
        {/* AI Tip */}
        <Card className="mb-6 bg-gradient-to-r from-ai-purple-50 to-blue-50 border-ai-purple-200">
          <CardContent className="p-4 flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-ai-purple-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-slate-700">
              <strong>AI 추천:</strong> 청년월세 지원 마감이 41일 남았습니다.
              회원님의 조건에 95% 부합하니 빠른 신청을 권장드립니다.
            </p>
          </CardContent>
        </Card>

        {/* Actions Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {loading ? (
            <>
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
            </>
          ) : (
            filteredActions.map((action) => (
              <ActionCard key={action.id} action={action} />
            ))
          )}
        </div>

        {!loading && filteredActions.length === 0 && (
          <Card>
            <CardContent className="p-12 text-center">
              <Target className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500">해당 조건의 Action이 없습니다</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
