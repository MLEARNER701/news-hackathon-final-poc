'use client';

import { Card, CardContent } from '@/components/ui/Card';
import { Brain } from 'lucide-react';

interface StatusItem {
  label: string;
  value: string;
}

const STATUS_ITEMS: StatusItem[] = [
  { label: '분석된 뉴스', value: '1,247건' },
  { label: '추출된 인사이트', value: '89개' },
  { label: '매칭된 정책', value: '12개' },
];

export function AiStatusCard() {
  return (
    <Card gradient>
      <CardContent className="p-5">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-mk-red-500 via-ai-purple-500 to-blue-500 flex items-center justify-center">
            <Brain className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">AI 분석 현황</h3>
            <p className="text-xs text-slate-500">실시간 업데이트</p>
          </div>
        </div>

        <div className="space-y-3">
          {STATUS_ITEMS.map((item) => (
            <div key={item.label} className="flex items-center justify-between text-sm">
              <span className="text-slate-600">{item.label}</span>
              <span className="font-semibold text-slate-900">{item.value}</span>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-4 border-t border-slate-100">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span>마지막 업데이트: 방금 전</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
