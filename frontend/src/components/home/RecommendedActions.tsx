'use client';

import Link from 'next/link';
import { ActionCard } from '@/components/action/ActionCard';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { Target, ChevronRight } from 'lucide-react';
import type { Action } from '@/types';

interface RecommendedActionsProps {
  actions: Action[];
  loading: boolean;
}

export function RecommendedActions({ actions, loading }: RecommendedActionsProps) {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-mk-red-100 via-ai-purple-100 to-blue-100 flex items-center justify-center">
            <Target className="w-5 h-5 text-ai-purple-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">추천 Action</h2>
            <p className="text-sm text-slate-500">회원님께 맞는 정책을 찾았어요</p>
          </div>
        </div>
        <Link href="/action" className="flex items-center gap-1 text-sm text-ai-purple-600 hover:text-ai-purple-700 font-medium">
          전체 보기 <ChevronRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {loading ? (
          <>
            <CardSkeleton />
            <CardSkeleton />
          </>
        ) : (
          actions.slice(0, 2).map((action) => (
            <ActionCard key={action.id} action={action} />
          ))
        )}
      </div>
    </div>
  );
}
