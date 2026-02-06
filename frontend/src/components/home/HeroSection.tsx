'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import {
  Sparkles,
  Search,
  Brain,
  LineChart,
  Target,
  Shield,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface Feature {
  icon: LucideIcon;
  label: string;
  desc: string;
}

const FEATURES: Feature[] = [
  { icon: Brain, label: 'AI 뉴스 분석', desc: '실시간 트렌드 파악' },
  { icon: LineChart, label: '투자 시그널', desc: '산업별 인사이트' },
  { icon: Target, label: '맞춤 Action', desc: '정책 혜택 추천' },
  { icon: Shield, label: '신뢰도 검증', desc: '출처 기반 정보' },
];

const POPULAR_TAGS = ['청년 정책', '반도체', '이차전지', '부동산', 'AI'];

export function HeroSection() {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900">
      <div className="absolute inset-0 bg-mesh-gradient opacity-30" />
      <div className="absolute inset-0">
        <div className="absolute top-20 left-10 w-72 h-72 bg-mk-red-500/20 rounded-full blur-[100px] animate-pulse-slow" />
        <div className="absolute top-40 right-20 w-96 h-96 bg-ai-purple-500/20 rounded-full blur-[120px] animate-pulse-slow" style={{ animationDelay: '1s' }} />
        <div className="absolute bottom-20 left-1/3 w-80 h-80 bg-blue-500/20 rounded-full blur-[100px] animate-pulse-slow" style={{ animationDelay: '2s' }} />
      </div>

      <div className="relative container mx-auto px-4 py-20 md:py-32">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-8">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            <span className="text-sm text-white/80">AI 실시간 분석 중</span>
            <Sparkles className="w-4 h-4 text-ai-purple-400" />
          </div>

          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
            뉴스에서
            <span className="block mt-2 bg-gradient-to-r from-mk-red-400 via-ai-purple-400 to-blue-400 bg-clip-text text-transparent">
              나만의 Action을 발견하세요
            </span>
          </h1>

          <p className="text-lg md:text-xl text-slate-300 mb-10 max-w-2xl mx-auto">
            AI가 수백 개의 뉴스를 분석하여 당신에게 필요한
            <br className="hidden md:block" />
            정책 혜택과 투자 인사이트를 찾아드립니다
          </p>

          <div className="max-w-2xl mx-auto">
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-mk-red-500 via-ai-purple-500 to-blue-500 rounded-2xl blur opacity-30 group-hover:opacity-50 transition duration-500" />
              <div className="relative flex items-center bg-white rounded-xl shadow-xl">
                <Search className="w-5 h-5 text-slate-400 ml-4" />
                <input
                  type="text"
                  placeholder="관심 있는 주제를 검색하세요 (예: 청년 정책, 반도체, 전기차)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 px-4 py-4 text-slate-900 placeholder-slate-400 bg-transparent border-none focus:outline-none"
                />
                <Button variant="ai" className="m-2">
                  <Sparkles className="w-4 h-4" />
                  AI 분석
                </Button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 mt-6">
            <span className="text-sm text-slate-400">인기 검색:</span>
            {POPULAR_TAGS.map((tag) => (
              <button
                key={tag}
                onClick={() => setSearchQuery(tag)}
                className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white/80 text-sm transition-colors"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="relative container mx-auto px-4 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
          {FEATURES.map((feature, idx) => (
            <div
              key={idx}
              className="flex items-center gap-3 p-4 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10"
            >
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-mk-red-500/20 to-ai-purple-500/20 flex items-center justify-center">
                <feature.icon className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-white font-medium">{feature.label}</div>
                <div className="text-slate-400 text-sm">{feature.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
