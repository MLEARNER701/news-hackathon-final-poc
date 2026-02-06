'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ActionChecklist } from '@/components/action/ActionChecklist';
import { ArticleSkeleton } from '@/components/ui/Skeleton';
import {
  ArrowLeft,
  Target,
  Gift,
  Calendar,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  FileText,
  Sparkles
} from 'lucide-react';
import type { Action, ChecklistItem } from '@/types';

const MOCK_ACTION: Action = {
  id: 'action_001',
  title: '청년월세 한시 특별지원',
  description: '청년의 주거비 부담 완화를 위한 월세 지원 사업입니다. 월세로 거주하는 청년에게 월 최대 20만원씩 12개월간 지원됩니다.',
  action_type: '정책 신청',
  benefit_amount: '월 최대 20만원 (12개월)',
  benefit_description: '총 최대 240만원 지원',
  deadline: '2025-02-28',
  deadline_d_day: 41,
  application_url: 'https://www.bokjiro.go.kr/',
  checklist: [
    { id: 'check_001', title: '주민등록등본 준비', how_to_get: '정부24(gov.kr)에서 무료 발급 가능', required: true, is_completed: false },
    { id: 'check_002', title: '소득확인서류 준비', how_to_get: '국세청 홈택스에서 소득금액증명원 발급', required: true, is_completed: false },
    { id: 'check_003', title: '임대차계약서 사본 준비', how_to_get: '현재 거주 중인 집의 계약서 사본 준비', required: true, is_completed: false },
    { id: 'check_004', title: '통장 사본 준비', how_to_get: '지원금 수령용 본인 명의 계좌', required: true, is_completed: false },
    { id: 'check_005', title: '신청서 작성 및 제출', how_to_get: 'https://www.bokjiro.go.kr/ 에서 신청', required: true, is_completed: false },
  ],
  required_documents: ['주민등록등본', '소득확인서류', '임대차계약서 사본', '통장 사본'],
  match_score: 0.95,
  match_reasons: ['20대 조건 충족', '월세 조건 충족', '소득 조건 충족'],
  related_news_ids: ['news_001', 'news_002', 'news_003'],
  status: 'deadline_soon'
};

export default function ActionDetailPage() {
  const params = useParams();
  const actionId = params.id as string;

  const [action, setAction] = useState<Action | null>(null);
  const [checklist, setChecklist] = useState<ChecklistItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAction = async () => {
      try {
        const response = await fetch(`http://localhost:8000/api/action/${actionId}?user_id=user_001`);
        if (response.ok) {
          const data = await response.json();
          setAction(data.data?.action || MOCK_ACTION);
          setChecklist(data.data?.action?.checklist || MOCK_ACTION.checklist);
        } else {
          setAction(MOCK_ACTION);
          setChecklist(MOCK_ACTION.checklist);
        }
      } catch (error) {
        setAction(MOCK_ACTION);
        setChecklist(MOCK_ACTION.checklist);
      } finally {
        setLoading(false);
      }
    };

    fetchAction();
  }, [actionId]);

  const handleChecklistToggle = async (itemId: string, isCompleted: boolean) => {
    // Update local state
    setChecklist(prev =>
      prev.map(item =>
        item.id === itemId ? { ...item, is_completed: isCompleted } : item
      )
    );

    // Send to API
    try {
      await fetch(`http://localhost:8000/api/action/${actionId}/checklist/${itemId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: 'user_001', is_completed: isCompleted }),
      });
    } catch (error) {
      // Silently handle checklist update failure - UI state will revert on next fetch
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="container mx-auto px-4 py-8">
          <ArticleSkeleton />
        </div>
      </div>
    );
  }

  if (!action) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <Target className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500">Action을 찾을 수 없습니다</p>
          <Link href="/action">
            <Button variant="outline" className="mt-4">
              목록으로 돌아가기
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const statusConfig = {
    available: { bg: 'bg-green-100', text: 'text-green-700', label: '신청 가능' },
    deadline_soon: { bg: 'bg-amber-100', text: 'text-amber-700', label: '마감 임박' },
    expired: { bg: 'bg-gray-100', text: 'text-gray-500', label: '마감' },
    not_eligible: { bg: 'bg-gray-100', text: 'text-gray-500', label: '자격 미충족' },
  };

  const config = statusConfig[action.status];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-mk-red-600 via-ai-purple-600 to-blue-600">
        <div className="container mx-auto px-4 py-8">
          <Link href="/action" className="inline-flex items-center gap-2 text-white/80 hover:text-white mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Action 목록으로
          </Link>

          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <Target className="w-8 h-8 text-white" />
              </div>
              <div>
                <Badge className={`${config.bg} ${config.text} mb-2`}>
                  {config.label}
                </Badge>
                <h1 className="text-2xl md:text-3xl font-bold text-white">{action.title}</h1>
                <p className="text-white/80 mt-2">{action.action_type}</p>
              </div>
            </div>

            {action.benefit_amount && (
              <Card className="bg-white/10 backdrop-blur-sm border-white/20">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <Gift className="w-6 h-6 text-green-300" />
                    <div>
                      <p className="text-white/70 text-sm">예상 혜택</p>
                      <p className="text-xl font-bold text-white">{action.benefit_amount}</p>
                      {action.benefit_description && (
                        <p className="text-white/60 text-sm">{action.benefit_description}</p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Description */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-ai-purple-600" />
                  상세 설명
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600 leading-relaxed">{action.description}</p>
              </CardContent>
            </Card>

            {/* Checklist */}
            <ActionChecklist
              actionTitle={action.title}
              items={checklist}
              applicationUrl={action.application_url}
              onItemToggle={handleChecklistToggle}
            />
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Match Info */}
            {action.match_score !== undefined && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-ai-purple-600" />
                    매칭 정보
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-slate-600">매칭률</span>
                      <span className="text-lg font-bold text-ai-purple-600">
                        {Math.round(action.match_score * 100)}%
                      </span>
                    </div>
                    <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-mk-red-500 via-ai-purple-500 to-blue-500 rounded-full"
                        style={{ width: `${action.match_score * 100}%` }}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    {action.match_reasons.map((reason, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-sm">
                        <CheckCircle2 className="w-4 h-4 text-green-600" />
                        <span className="text-slate-600">{reason}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Deadline */}
            {action.deadline && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-ai-purple-600" />
                    신청 기한
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-slate-900 mb-1">
                      D-{action.deadline_d_day}
                    </p>
                    <p className="text-slate-500">{action.deadline}</p>
                    {action.deadline_d_day !== undefined && action.deadline_d_day <= 30 && (
                      <div className="mt-3 flex items-center justify-center gap-1.5 text-amber-600">
                        <AlertCircle className="w-4 h-4" />
                        <span className="text-sm font-medium">마감이 얼마 남지 않았어요!</span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Quick Apply */}
            {action.application_url && (
              <Button
                variant="ai"
                size="lg"
                className="w-full"
                onClick={() => window.open(action.application_url, '_blank')}
              >
                신청 페이지로 이동
                <ExternalLink className="w-4 h-4 ml-2" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
