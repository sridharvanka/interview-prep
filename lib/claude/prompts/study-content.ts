import type { Role } from '@/lib/db/types';
import { ROLE_CATEGORIES } from '@/lib/constants/categories';

export function buildStudyContentSystem(role: Role, roleContext: string): string {
  return `${roleContext}

You generate comprehensive interview study guides. Always use markdown with clear headers and structured sections.`;
}

export function buildStudyContentPrompt(topic: {
  title: string;
  role: Role;
  category: string;
  description?: string | null;
}): string {
  const categoryLabel = ROLE_CATEGORIES[topic.role].find(c => c.value === topic.category)?.label ?? topic.category;

  return `Generate a comprehensive interview prep deep-dive for the following topic:

**Topic:** ${topic.title}
**Role:** ${topic.role} (${categoryLabel})
${topic.description ? `**Context:** ${topic.description}` : ''}

Structure your response with EXACTLY these sections:

## Overview
2-3 sentences: what this is, why it matters in ${topic.role} interviews.

## Key Concepts
5-8 bullet points covering the core ideas an interviewer will probe.

## Frameworks & Mental Models
Specific named frameworks to apply (e.g., CIRCLES, RICE, STAR). Explain each briefly.

## Common Interview Questions
5 real interview questions at this topic (mix beginner to senior level). Number them.

## Example Answer Walkthrough
One fully worked example showing ideal structure, depth, and language.

## Common Mistakes to Avoid
3-5 pitfalls candidates fall into, with brief explanation of why they matter.

## 60-Second Recall Checklist
Bulleted list of 5-7 things to remember if you have 60 seconds before the interview.`;
}
