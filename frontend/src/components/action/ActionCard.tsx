'use client';

import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import {
  Target,
  Calendar,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  Gift,
  Clock
} from 'lucide-react';
import type { Action } from '@/types';

interface ActionCardProps {
  action: Action;
}

export function ActionCard({ action }: ActionCardProps) {
  const statusConfig = {
    available: {
      badge: 'positive',
      label: '신청 가능',
      icon: CheckCircle2,
    },
    deadline_soon: {
      badge: 'warning',
      label: '마감 임박',
      icon: AlertCircle,
    },
    expired: {
      badge: 'neutral',
      label: '마감',
      icon: Clock,
    },
    not_eligible: {
      badge: 'neutral',
      label: '자격 미충족',
      icon: AlertCircle,
    },
  };

  const config = statusConfig[action.status];
  const StatusIcon = config.icon;

  return (
    <Link href={`/action/${action.id}`}>
      <Card hover className="overflow-hidden">
        {/* Top gradient bar */}
        <div className="h-1 bg-gradient-to-r from-mk-red-500 via-ai-purple-500 to-blue-500" />

        <CardContent className="p-5">
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-mk-red-100 via-ai-purple-100 to-blue-100 flex items-center justify-center">
                <Target className="w-6 h-6 text-ai-purple-600" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">{action.title}</h3>
                <span className="text-sm text-slate-500">{action.action_type}</span>
              </div>
            </div>
            <Badge variant={config.badge as any} size="md" className="flex items-center gap-1">
              <StatusIcon className="w-3.5 h-3.5" />
              {config.label}
            </Badge>
          </div>

          {/* Description */}
          <p className="text-sm text-slate-600 mb-4 line-clamp-2">
            {action.description}
          </p>

          {/* Benefit */}
          {action.benefit_amount && (
            <div className="flex items-center gap-2 mb-4 p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-100">
              <Gift className="w-5 h-5 text-green-600" />
              <div>
                <span className="text-lg font-bold text-green-700">{action.benefit_amount}</span>
                {action.benefit_description && (
                  <span className="text-sm text-green-600 ml-2">{action.benefit_description}</span>
                )}
              </div>
            </div>
          )}

          {/* Match Score & Deadline */}
          <div className="flex items-center justify-between mb-4">
            {action.match_score !== undefined && (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  <div className="w-16 h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-mk-red-500 to-ai-purple-500 rounded-full"
                      style={{ width: `${action.match_score * 100}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium text-ai-purple-600">
                    {Math.round(action.match_score * 100)}% 매칭
                  </span>
                </div>
              </div>
            )}

            {action.deadline_d_day !== undefined && action.deadline_d_day >= 0 && (
              <div className="flex items-center gap-1.5 text-sm">
                <Calendar className="w-4 h-4 text-slate-400" />
                <span className={action.deadline_d_day <= 30 ? 'text-amber-600 font-medium' : 'text-slate-500'}>
                  D-{action.deadline_d_day}
                </span>
              </div>
            )}
          </div>

          {/* Match Reasons */}
          {action.match_reasons.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-4">
              {action.match_reasons.slice(0, 3).map((reason, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 px-2 py-0.5 bg-ai-purple-50 text-ai-purple-700 rounded text-xs"
                >
                  <CheckCircle2 className="w-3 h-3" />
                  {reason}
                </span>
              ))}
            </div>
          )}

          {/* CTA */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <span className="text-xs text-slate-500">
              필요 서류 {action.required_documents.length}개
            </span>
            <Button variant="ghost" size="sm" className="text-ai-purple-600">
              자세히 보기
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
