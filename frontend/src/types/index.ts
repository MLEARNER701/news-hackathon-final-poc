// User types
export interface UserProfile {
  id: string;
  userId?: string;
  ageGroup?: AgeGroup;
  region?: string;
  housingType?: string;
  incomeLevel?: string;
  employmentStatus?: string;
  interests: string[];
  investmentInterests: string[];
  preferredDifficulty: DifficultyLevel;
}

export type AgeGroup = '10대' | '20대' | '30대' | '40대' | '50대' | '60대 이상';
export type DifficultyLevel = 'easy' | 'standard' | 'detailed';

// News types
export interface News {
  id: string;
  title: string;
  content: string;
  summary?: string;
  published_at: string;
  source: string;
  category: string;
  industry?: string;
  keywords: string[];
  url: string;
  image_url?: string;
  topic_chain_id?: string;
  is_latest_in_chain: boolean;
  sentiment?: 'positive' | 'negative' | 'neutral';
}

export interface NewsCategory {
  id: string;
  name: string;
  count: number;
}

export interface NewsCluster {
  cluster_id: string;
  topic: string;
  news_ids: string[];
  news_count: number;
  date_range: string;
  latest_news: News;
}

// Article types
export interface Article {
  id: string;
  title: string;
  summary: string;
  sections: ArticleSection[];
  ai_process?: {
    searched_news: number;
    used_news: number;
    model: string;
  };
  personalized_insights?: string;
  difficulty: DifficultyLevel;
  topic: string;
  source_news_ids: string[];
  news_date_range: string;
  generated_at: string;
  key_changes?: string[];
  action_items?: string[];
}

export interface ArticleSection {
  title: string;
  content: string;
  source_news_ids: string[];
  timestamp_range?: string;
}

// Action types
export interface Action {
  id: string;
  title: string;
  description: string;
  action_type: string;
  benefit_amount?: string;
  benefit_description?: string;
  deadline?: string;
  deadline_d_day?: number;
  application_url?: string;
  checklist: ChecklistItem[];
  required_documents: string[];
  match_score?: number;
  match_reasons: string[];
  related_news_ids: string[];
  status: 'available' | 'deadline_soon' | 'expired' | 'not_eligible';
}

export interface ChecklistItem {
  id: string;
  title: string;
  description?: string;
  how_to_get?: string;
  required: boolean;
  is_completed: boolean;
}

// Investment types
export interface IndustrySummary {
  industry: string;
  industry_kr: string;
  signal: 'positive' | 'negative' | 'neutral';
  signal_reason: string;
  news_count: number;
  trend: 'up' | 'down' | 'stable';
  headline: string;
}

export interface IndustryDetail {
  industry: string;
  industry_kr: string;
  signal: 'positive' | 'negative' | 'neutral';
  ai_summary: string;
  key_points: string[];
  news_timeline: { date: string; news: News[] }[];
  related_etfs: ETFInfo[];
  sentiment_stats: {
    positive: number;
    negative: number;
    neutral: number;
  };
}

export interface ETFInfo {
  name: string;
  ticker: string;
  signal: 'positive' | 'negative' | 'neutral';
  return_1m?: string;
  return_3m?: string;
  description?: string;
  top_holdings: string[];
  info_url?: string;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
}
