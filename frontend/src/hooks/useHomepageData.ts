'use client';

import { useState, useEffect } from 'react';
import { newsApi, investmentApi, actionApi } from '@/lib/api';
import { MOCK_NEWS, MOCK_INDUSTRIES, MOCK_ACTIONS } from '@/data/mockData';
import type { News, IndustrySummary, Action } from '@/types';

interface HomepageData {
  news: News[];
  industries: IndustrySummary[];
  actions: Action[];
  loading: boolean;
  error: string | null;
}

export function useHomepageData(): HomepageData {
  const [news, setNews] = useState<News[]>([]);
  const [industries, setIndustries] = useState<IndustrySummary[]>([]);
  const [actions, setActions] = useState<Action[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [newsResult, industriesResult, actionsResult] = await Promise.all([
          newsApi.search('청년', { limit: 3 }).catch(() => null),
          investmentApi.getIndustries().catch(() => null),
          actionApi.getRecommendations('user_001').catch(() => null),
        ]);

        setNews(
          newsResult?.success && newsResult.data?.news
            ? newsResult.data.news
            : MOCK_NEWS
        );

        setIndustries(
          industriesResult?.success && industriesResult.data?.industries
            ? industriesResult.data.industries
            : MOCK_INDUSTRIES
        );

        setActions(
          actionsResult?.success && actionsResult.data?.recommendations
            ? actionsResult.data.recommendations
            : MOCK_ACTIONS
        );
      } catch {
        setNews(MOCK_NEWS);
        setIndustries(MOCK_INDUSTRIES);
        setActions(MOCK_ACTIONS);
        setError('Failed to fetch data from API');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return { news, industries, actions, loading, error };
}
