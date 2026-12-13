import type { Department } from '../types/api';

export interface ComposedMessage {
  subject: string;
  body: string;
}

interface ComposeInput {
  department: Department;
  categoryLabel: string;
  requestId?: string;
}

const SUBJECTS: Record<string, string> = {
  ACADEMIC_STRESS: 'Request for academic support',
  WELLBEING: 'Request for wellbeing support',
  FINANCIAL: 'Question about financial support',
  ACCOMMODATION: 'Request about accommodation support',
  PERSONAL: 'Request for personal support',
  HEALTH: 'Request for health support',
  CAREER: 'Request for career guidance',
  OTHER: 'Request for support',
};

const OPENERS: Record<string, string> = {
  ACADEMIC_STRESS:
    'I am a student looking for guidance regarding my current academic workload.',
  WELLBEING:
    'I am a student and I would like to talk to someone about how I have been feeling.',
  FINANCIAL:
    'I am a student and I would like to understand the financial support available to me.',
  ACCOMMODATION:
    'I am a student and I would like help with my current accommodation situation.',
  PERSONAL:
    'I am a student and I would like to speak to someone about a personal situation.',
  HEALTH:
    'I am a student and I would like advice about a health concern.',
  CAREER:
    'I am a student and I would like guidance on my next career steps.',
  OTHER:
    'I am a student and I would like some guidance about where to get support.',
};

export function composeMessage({ department, categoryLabel, requestId }: ComposeInput): ComposedMessage {
  const categoryKey =
    Object.keys(SUBJECTS).find((key) => key === department.category) ?? 'OTHER';
  const subject = SUBJECTS[categoryKey] ?? SUBJECTS.OTHER;
  const opener = OPENERS[categoryKey] ?? OPENERS.OTHER;

  const lines = [
    'Hello,',
    '',
    opener,
    `I found ${department.name} through StudEase, which suggested it for ${categoryLabel.toLowerCase()}.`,
    'I would appreciate an opportunity to understand what support is available and how I can access it.',
  ];

  if (requestId) {
    lines.push('', `My StudEase reference is ${requestId}.`);
  }

  lines.push(
    '',
    'I am happy to share more details when we speak. Please let me know a suitable time.',
    '',
    'Thank you.',
    '',
    '[Your name and student number, so the department can find your record]',
  );

  return { subject, body: lines.join('\n') };
}
