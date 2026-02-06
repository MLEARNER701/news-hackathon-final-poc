'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
  CheckCircle2,
  Circle,
  ExternalLink,
  HelpCircle,
  FileText,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import type { ChecklistItem } from '@/types';

interface ActionChecklistProps {
  actionTitle: string;
  items: ChecklistItem[];
  applicationUrl?: string;
  onItemToggle: (itemId: string, isCompleted: boolean) => void;
}

export function ActionChecklist({
  actionTitle,
  items,
  applicationUrl,
  onItemToggle,
}: ActionChecklistProps) {
  const [expandedItem, setExpandedItem] = useState<string | null>(null);

  const completedCount = items.filter((item) => item.is_completed).length;
  const requiredItems = items.filter((item) => item.required);
  const allRequiredCompleted = requiredItems.every((item) => item.is_completed);
  const progress = items.length > 0 ? (completedCount / items.length) * 100 : 0;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-ai-purple-600" />
            신청 체크리스트
          </CardTitle>
          <span className="text-sm font-medium text-slate-500">
            {completedCount}/{items.length} 완료
          </span>
        </div>

        {/* Progress bar */}
        <div className="mt-3">
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-mk-red-500 via-ai-purple-500 to-blue-500 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className={`rounded-lg border transition-all duration-200 ${
              item.is_completed
                ? 'bg-green-50 border-green-200'
                : 'bg-white border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="flex items-start gap-3 p-4">
              {/* Checkbox */}
              <button
                onClick={() => onItemToggle(item.id, !item.is_completed)}
                className="mt-0.5 transition-transform hover:scale-110 focus:outline-none"
              >
                {item.is_completed ? (
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                ) : (
                  <Circle className="w-5 h-5 text-slate-300 hover:text-slate-400" />
                )}
              </button>

              {/* Content */}
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`font-medium ${
                      item.is_completed ? 'text-green-700 line-through' : 'text-slate-900'
                    }`}
                  >
                    {item.title}
                  </span>
                  {item.required && (
                    <span className="text-xs text-mk-red-500 font-medium">필수</span>
                  )}
                </div>

                {item.description && (
                  <p className="text-sm text-slate-500 mt-1">{item.description}</p>
                )}
              </div>

              {/* Expand button */}
              {item.how_to_get && (
                <button
                  onClick={() => setExpandedItem(expandedItem === item.id ? null : item.id)}
                  className="p-1 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  {expandedItem === item.id ? (
                    <ChevronUp className="w-4 h-4 text-slate-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  )}
                </button>
              )}
            </div>

            {/* Expanded content */}
            {expandedItem === item.id && item.how_to_get && (
              <div className="px-4 pb-4 pt-0">
                <div className="flex items-start gap-2 p-3 bg-blue-50 rounded-lg border border-blue-100">
                  <HelpCircle className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-blue-700">{item.how_to_get}</p>
                </div>
              </div>
            )}
          </div>
        ))}

        {/* Submit button */}
        <div className="pt-4 mt-4 border-t border-slate-100">
          {applicationUrl ? (
            <Button
              variant="ai"
              size="lg"
              className="w-full"
              disabled={!allRequiredCompleted}
              onClick={() => window.open(applicationUrl, '_blank')}
            >
              {allRequiredCompleted ? (
                <>
                  신청 페이지로 이동
                  <ExternalLink className="ml-2 w-4 h-4" />
                </>
              ) : (
                '필수 항목을 모두 완료해주세요'
              )}
            </Button>
          ) : (
            <p className="text-sm text-slate-500 text-center">신청 URL이 없습니다</p>
          )}

          {!allRequiredCompleted && (
            <p className="text-xs text-center text-slate-400 mt-2">
              필수 항목 {requiredItems.filter((i) => !i.is_completed).length}개 남음
            </p>
          )}
        </div>

        {/* Disclaimer */}
        <p className="text-xs text-slate-400 text-center pt-2">
          본 서비스는 정보 제공 목적이며, 최종 자격 여부는 신청 기관에서 확인됩니다.
        </p>
      </CardContent>
    </Card>
  );
}
