import type { Role } from '@/lib/db/types';

export function buildTrendsPrompt(opts: {
  role: Role | 'all';
  topicArea?: string;
}): string {
  const roleLabel = opts.role === 'all'
    ? 'Product Manager, Technical Program Manager, Software Engineer, and Full Stack Builder'
    : opts.role === 'PM' ? 'Product Manager'
    : opts.role === 'TPM' ? 'Technical Program Manager'
    : opts.role === 'FSB' ? 'Full Stack Builder (an AI-era role that combines product thinking, design, and coding to take ideas from concept to launch — as pioneered by LinkedIn and adopted in various forms at Microsoft, Meta, Amazon, and Google)'
    : 'Software Engineer';

  return `Research and summarize the latest developments and trends relevant to ${roleLabel} interview candidates in ${new Date().getFullYear()}.
${opts.topicArea ? `Focus area: ${opts.topicArea}` : ''}

Cover what's actually being discussed in interviews at top tech companies RIGHT NOW.

Structure your response as:

## Latest Trends & Developments
### [Trend 1 Title]
[2-3 sentences explaining the trend and why interviewers ask about it now]

### [Trend 2 Title]
[2-3 sentences]

[Continue for 4-6 total trends]

---

## What Interviewers Are Asking About
Bullet list of 5-8 specific questions or topics that are hot right now for this role.

---

## What to Know & Say
For each trend above, 1-2 bullet points on the "smart thing to say" that signals you're up-to-date.

---

## Recommended Prep
3-4 specific resources, tools, or activities to get up to speed (frameworks, case studies, open-source projects, etc.)

Be specific, current, and practical. Avoid generic advice.`;
}
