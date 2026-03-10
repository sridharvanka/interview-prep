import type { Role } from '@/lib/db/types';

export function buildQuizQuestionPrompt(opts: {
  role: Role;
  category: string;
  topicTitle?: string;
  previousQuestions?: string[];
  questionNumber: number;
  totalQuestions: number;
}): string {
  const avoid = opts.previousQuestions?.length
    ? `\n\nAVOID repeating these topics already asked:\n${opts.previousQuestions.map(q => `- ${q}`).join('\n')}`
    : '';

  return `Generate question ${opts.questionNumber} of ${opts.totalQuestions} for a ${opts.role} interview.
Category: ${opts.category}${opts.topicTitle ? `\nFocus topic: ${opts.topicTitle}` : ''}
${avoid}

Generate ONE interview question. The question should be realistic, specific, and appropriately challenging for a mid-to-senior level candidate.

Format your response as ONLY the question text (no preamble, no "Question:", no numbering). The question should be 1-4 sentences.

Include context/scenario if it's a scenario-based question. Be direct.`;
}

export function buildQuizEvaluationPrompt(opts: {
  role: Role;
  category: string;
  questionText: string;
  userAnswer: string;
}): string {
  return `Evaluate this ${opts.role} interview answer as a senior interviewer at a top tech company.

**Category:** ${opts.category}
**Question:** ${opts.questionText}

**Candidate's Answer:**
${opts.userAnswer}

---

Evaluate strictly. Provide your response in EXACTLY this format:

## Score: [X]/10

## What Worked Well
- [specific strength, be concrete]
- [specific strength]

## What Was Missing or Could Be Stronger
- [specific gap or improvement, be concrete]
- [specific gap]

## Ideal Answer Would Include
[2-4 sentences on what a 9-10/10 answer would have covered. Mention specific frameworks or concepts.]

## Follow-up Questions an Interviewer Would Ask
1. [follow-up that probes a weakness in the answer]
2. [follow-up that goes deeper on a strong point]

---
Scoring guide: 9-10=exceptional, 7-8=strong with minor gaps, 5-6=adequate but missing key elements, 3-4=partial/confused, 1-2=off-track`;
}
