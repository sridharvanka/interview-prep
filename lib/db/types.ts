export type Role = 'PM' | 'TPM' | 'SWE' | 'FSB';
export type Quality = 0 | 1 | 2 | 3 | 4 | 5;
export type Difficulty = 'easy' | 'medium' | 'hard';
export type SessionType = 'review' | 'quiz' | 'study';
export type QuizStatus = 'active' | 'completed' | 'abandoned';
export type ProjectStatus = 'suggested' | 'in_progress' | 'completed';
export type SM2Mode = 'gentle' | 'normal' | 'aggressive';

export interface Topic {
  id: number;
  title: string;
  description: string | null;
  role: Role;
  category: string;
  difficulty: Difficulty;
  tags: string[];
  isCustom: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SRCard {
  id: number;
  topicId: number;
  easeFactor: number;
  interval: number;
  repetitions: number;
  nextReviewAt: string;
  lastReviewedAt: string | null;
  totalReviews: number;
  totalCorrect: number;
}

export interface ReviewItem {
  topic: Topic;
  srCard: SRCard;
  isOverdue: boolean;
  daysOverdue: number;
}

export interface ReviewLog {
  id: number;
  topicId: number;
  quality: Quality;
  easeFactorBefore: number;
  intervalBefore: number;
  easeFactorAfter: number;
  intervalAfter: number;
  reviewedAt: string;
  sessionType: SessionType;
}

export interface QuizSession {
  id: number;
  role: Role;
  category: string | null;
  topicId: number | null;
  status: QuizStatus;
  totalQuestions: number;
  questionsDone: number;
  totalScore: number;
  maxScore: number;
  startedAt: string;
  completedAt: string | null;
}

export interface QuizQuestion {
  id: number;
  sessionId: number;
  topicId: number | null;
  questionText: string;
  questionType: 'open_ended' | 'scenario' | 'coding' | 'system_design';
  userAnswer: string | null;
  score: number | null;
  feedback: string | null;
  modelScoreRationale: string | null;
  questionOrder: number;
  answeredAt: string | null;
  createdAt: string;
}

export interface ProjectSuggestion {
  id: number;
  role: Role;
  category: string;
  title: string;
  description: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedHours: number | null;
  skillsCovered: string[];
  status: ProjectStatus;
  isBookmarked: boolean;
  generatedAt: string;
}

export interface TrendReport {
  id: number;
  role: Role | 'all';
  topicArea: string;
  content: string;
  keyPoints: string[];
  sourcesNoted: string[];
  modelUsed: string;
  generatedAt: string;
  isPinned: boolean;
}

export interface UserSettings {
  id: 1;
  activeRole: Role | 'all';
  dailyReviewTarget: number;
  dailyNewTopics: number;
  streakCurrent: number;
  streakLongest: number;
  lastActivityDate: string | null;
  onboardingComplete: boolean;
  weightPm: number;
  weightTpm: number;
  weightSwe: number;
  dailyCapPm: number;
  dailyCapTpm: number;
  dailyCapSwe: number;
  sm2Mode: SM2Mode;
  disabledCategories: string[];
  createdAt: string;
  updatedAt: string;
}

export interface AnalyticsData {
  streak: { current: number; longest: number; lastActivity: string | null };
  coverage: Record<Role, { total: number; studied: number; mastered: number }>;
  retention: Record<Role, number>;
  reviewsPerDay: { date: string; count: number }[];
  categoryBreakdown: { role: Role; category: string; avgEF: number; topicsReviewed: number }[];
  weakTopics: ReviewItem[];
  recentActivity: ReviewLog[];
}

export interface StudyContent {
  id: number;
  topicId: number;
  contentType: string;
  content: string;
  modelUsed: string;
  tokenCount: number | null;
  createdAt: string;
}
