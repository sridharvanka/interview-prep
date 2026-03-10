import type { Role } from '@/lib/db/types';

export function buildProjectSuggestionsPrompt(opts: {
  role: Role;
  category: string;
  existingTitles?: string[];
}): string {
  const avoid = opts.existingTitles?.length
    ? `\n\nAvoid suggesting these already-listed projects:\n${opts.existingTitles.map(t => `- ${t}`).join('\n')}`
    : '';

  return `Suggest 4 hands-on projects for someone preparing for ${opts.role} (${opts.category}) interviews at top tech companies.

Projects should help them build real skills AND have concrete artifacts to discuss in interviews (PRDs, dashboards, code, frameworks, retrospectives, etc.).
${avoid}

For each project, provide EXACTLY this format:

---
### [Project Title]
**Difficulty:** [Beginner | Intermediate | Advanced]
**Estimated Time:** [X-Y hours]
**Skills Practiced:** [comma-separated list]

**Description:**
[2-3 sentences describing the project and what they'll build]

**Deliverables:**
- [specific artifact 1]
- [specific artifact 2]
- [specific artifact 3]

**Interview Angle:**
[1-2 sentences on how to discuss this project in an interview to showcase relevant skills]
---

Make projects realistic, specific, and immediately actionable. No vague "build a web app" suggestions.`;
}
