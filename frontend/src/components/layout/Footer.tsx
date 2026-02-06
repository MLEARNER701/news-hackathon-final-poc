import Link from 'next/link';
import { Sparkles } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-mk-red-600 via-ai-purple-600 to-blue-500 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="text-sm font-semibold text-slate-700">News to Action</span>
          </div>

          {/* Links */}
          <div className="flex items-center gap-6 text-sm text-slate-500">
            <Link href="/about" className="hover:text-slate-700 transition-colors">
              서비스 소개
            </Link>
            <Link href="/privacy" className="hover:text-slate-700 transition-colors">
              개인정보처리방침
            </Link>
            <Link href="/terms" className="hover:text-slate-700 transition-colors">
              이용약관
            </Link>
          </div>

          {/* Copyright */}
          <div className="text-sm text-slate-400">
            <span>Powered by </span>
            <span className="font-medium text-ai-purple-600">Claude AI</span>
            <span> & </span>
            <span className="font-medium text-mk-red-600">매일경제</span>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-6 pt-6 border-t border-slate-100">
          <p className="text-xs text-slate-400 text-center">
            본 서비스는 AI 기반 정보 제공 목적이며, 투자 및 정책 신청의 최종 결정은 사용자 본인의 책임입니다.
            <br />
            정확한 정보는 공식 기관을 통해 확인해주세요.
          </p>
        </div>
      </div>
    </footer>
  );
}
