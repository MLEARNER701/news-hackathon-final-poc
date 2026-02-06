'use client';

import { useHomepageData } from '@/hooks/useHomepageData';
import { HeroSection } from '@/components/home/HeroSection';
import { RecommendedActions } from '@/components/home/RecommendedActions';
import { LatestNews } from '@/components/home/LatestNews';
import { InvestmentSignals } from '@/components/home/InvestmentSignals';
import { AiStatusCard } from '@/components/home/AiStatusCard';

export default function HomePage() {
  const { news, industries, actions, loading } = useHomepageData();

  return (
    <div className="min-h-screen">
      <HeroSection />

      <section className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <RecommendedActions actions={actions} loading={loading} />
            <LatestNews news={news} loading={loading} />
          </div>

          <div className="space-y-6">
            <InvestmentSignals industries={industries} loading={loading} />
            <AiStatusCard />
          </div>
        </div>
      </section>
    </div>
  );
}
