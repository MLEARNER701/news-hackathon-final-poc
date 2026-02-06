import type {
  News,
  NewsCluster,
  NewsCategory,
  Article,
  Action,
  ChecklistItem,
  IndustrySummary,
  IndustryDetail,
  ETFInfo,
  UserProfile,
  ApiResponse
} from '@/types';

interface ActionEligibility {
  is_eligible: boolean;
  reasons: string[];
}

interface OnboardingData {
  age_group?: string;
  region?: string;
  housing_type?: string;
  income_level?: string;
  employment_status?: string;
  interests?: string[];
  investment_interests?: string[];
}

interface UserFeed {
  news: News[];
  actions: Action[];
  total: number;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

async function fetchApi<T>(
  endpoint: string,
  options?: RequestInit
): Promise<ApiResponse<T>> {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    return {
      success: false,
      error: {
        code: 'FETCH_ERROR',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
    };
  }
}

// News API
export const newsApi = {
  search: (query: string, options?: { daysBack?: number; category?: string; limit?: number }) =>
    fetchApi<{ news: News[]; clusters: NewsCluster[]; total: number }>(
      `/api/news/search?q=${encodeURIComponent(query)}&days_back=${options?.daysBack || 30}&limit=${options?.limit || 20}${options?.category ? `&category=${options.category}` : ''}`
    ),

  getLiveNews: (category?: string, limit = 20) =>
    fetchApi<{ news: News[]; total: number }>(
      `/api/news/live?limit=${limit}${category ? `&category=${encodeURIComponent(category)}` : ''}`
    ),

  getCategories: () =>
    fetchApi<{ categories: NewsCategory[] }>('/api/news/categories'),

  getClusterTimeline: (clusterId: string) =>
    fetchApi<{ cluster_id: string; topic: string; timeline: { date: string; news: News[] }[] }>(
      `/api/news/cluster/${clusterId}`
    ),

  getTrending: (limit = 10) =>
    fetchApi<{ trending: { topic: string; news_count: number; trend: string }[] }>(
      `/api/news/trending?limit=${limit}`
    ),
};

// Article API
export const articleApi = {
  generate: (params: { cluster_id?: string; query?: string; user_id?: string; difficulty?: string }) =>
    fetchApi<{ article: Article; sources: News[] }>('/api/article/generate', {
      method: 'POST',
      body: JSON.stringify(params),
    }),

  get: (articleId: string) =>
    fetchApi<{ article: Article }>(`/api/article/${articleId}`),
};

// Action API
export const actionApi = {
  getRecommendations: (userId: string) =>
    fetchApi<{ recommendations: Action[]; total_potential_benefit: string }>(
      `/api/action/recommendations?user_id=${userId}`
    ),

  getDetail: (actionId: string, userId?: string) =>
    fetchApi<{ action: Action; eligibility: ActionEligibility; related_articles: Article[] }>(
      `/api/action/${actionId}${userId ? `?user_id=${userId}` : ''}`
    ),

  start: (actionId: string, userId: string) =>
    fetchApi<{ action: Action; started: boolean }>(`/api/action/${actionId}/start`, {
      method: 'POST',
      body: JSON.stringify({ user_id: userId }),
    }),

  updateChecklist: (actionId: string, itemId: string, userId: string, isCompleted: boolean) =>
    fetchApi<{ checklist_item: ChecklistItem }>(`/api/action/${actionId}/checklist/${itemId}`, {
      method: 'PATCH',
      body: JSON.stringify({ user_id: userId, is_completed: isCompleted }),
    }),
};

// Investment API
export const investmentApi = {
  getIndustries: () =>
    fetchApi<{ industries: IndustrySummary[]; updated_at: string }>('/api/investment/industries'),

  getIndustryDetail: (industry: string) =>
    fetchApi<IndustryDetail>(`/api/investment/industry/${industry}`),

  getEtfs: (industry: string) =>
    fetchApi<{ etfs: ETFInfo[] }>(`/api/investment/etf/${industry}`),
};

// User API
export const userApi = {
  onboarding: (data: OnboardingData) =>
    fetchApi<{ profile: UserProfile }>('/api/user/onboarding', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getProfile: (userId: string) =>
    fetchApi<{ profile: UserProfile }>(`/api/user/${userId}/profile`),

  updateProfile: (userId: string, updates: Partial<UserProfile>) =>
    fetchApi<{ profile: UserProfile }>(`/api/user/${userId}/profile`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    }),

  getFeed: (userId: string, limit = 20) =>
    fetchApi<UserFeed>(`/api/user/${userId}/feed?limit=${limit}`),
};
