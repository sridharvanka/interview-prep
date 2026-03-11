import type { Role } from '@/lib/db/types';

export const ROLE_CATEGORIES: Record<Role, { value: string; label: string; description: string }[]> = {
  PM: [
    { value: 'product_sense', label: 'Product Sense', description: 'Design, intuition, user empathy' },
    { value: 'metrics', label: 'Metrics & Analytics', description: 'Data-driven decisions, KPIs, analysis' },
    { value: 'execution', label: 'Execution & Roadmap', description: 'Prioritization, delivery, trade-offs' },
    { value: 'behavioral', label: 'Behavioral', description: 'Leadership, conflict, influence without authority' },
    { value: 'strategy', label: 'Strategy', description: 'Market analysis, go-to-market, competitive positioning' },
  ],
  TPM: [
    { value: 'program_management', label: 'Program Management', description: 'Project planning, risk, OKRs' },
    { value: 'cross_team', label: 'Cross-Team Coordination', description: 'Alignment, dependencies, communication' },
    { value: 'technical_depth', label: 'Technical Depth', description: 'Architecture, trade-offs, system understanding' },
    { value: 'behavioral', label: 'Behavioral', description: 'Influence, escalation, stakeholder management' },
    { value: 'process', label: 'Process & Tooling', description: 'Agile, JIRA, delivery metrics' },
  ],
  SWE: [
    { value: 'dsa', label: 'Data Structures & Algorithms', description: 'Arrays, trees, graphs, DP' },
    { value: 'system_design', label: 'System Design', description: 'Scalable systems, trade-offs, architecture' },
    { value: 'coding', label: 'Coding Patterns', description: 'Clean code, patterns, problem-solving' },
    { value: 'behavioral', label: 'Behavioral', description: 'Conflict, impact, growth mindset' },
    { value: 'fundamentals', label: 'CS Fundamentals', description: 'OS, networking, databases, concurrency' },
  ],
  FSB: [
    { value: 'ai_fluency', label: 'AI Tools & Fluency', description: 'AI-assisted coding, agent orchestration, LLM evaluation' },
    { value: 'product_to_code', label: 'Idea to Launch', description: 'Full-cycle ownership from concept to shipped product' },
    { value: 'system_design', label: 'AI-Native Architecture', description: 'Designing systems with LLMs, APIs, and deployment at the core' },
    { value: 'ux_and_craft', label: 'UX & Design Craft', description: 'User experience thinking, interface design, design systems' },
    { value: 'behavioral', label: 'Behavioral & Vision', description: 'Judgment, creativity, communication, builder mindset' },
  ],
};

export const ALL_CATEGORIES = Object.values(ROLE_CATEGORIES).flat();

export const ROLE_LABELS: Record<Role, string> = {
  PM: 'Product Manager',
  TPM: 'Technical Program Manager',
  SWE: 'Software Engineer',
  FSB: 'Full Stack Builder',
};

export const ROLE_COLORS: Record<Role, { bg: string; text: string; border: string }> = {
  PM: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  TPM: { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
  SWE: { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' },
  FSB: { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200' },
};

export const DIFFICULTY_LABELS = {
  easy: { label: 'Easy', color: 'text-green-600' },
  medium: { label: 'Medium', color: 'text-yellow-600' },
  hard: { label: 'Hard', color: 'text-red-600' },
};

export const QUALITY_LABELS: Record<number, { label: string; description: string; color: string }> = {
  0: { label: 'Blackout', description: 'No recall at all', color: 'bg-red-600 hover:bg-red-700' },
  1: { label: 'Wrong', description: 'Incorrect, hard to remember', color: 'bg-red-400 hover:bg-red-500' },
  2: { label: 'Wrong', description: 'Incorrect but felt familiar', color: 'bg-orange-400 hover:bg-orange-500' },
  3: { label: 'Hard', description: 'Correct with major difficulty', color: 'bg-yellow-500 hover:bg-yellow-600' },
  4: { label: 'Good', description: 'Correct after hesitation', color: 'bg-blue-500 hover:bg-blue-600' },
  5: { label: 'Easy', description: 'Perfect, instant recall', color: 'bg-green-500 hover:bg-green-600' },
};
