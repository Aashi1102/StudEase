import type {
  CreatedRequest,
  Department,
  Recommendation,
  TrackedRequest,
  TriageResponse,
} from '../types/api';

export const academicDepartment: Department = {
  id: 1,
  code: 'ACADEMIC_COUNSELLING',
  name: 'Academic Counselling',
  category: 'ACADEMIC_STRESS',
  categoryLabel: 'Academic pressure',
  description: 'Helps with workload planning, exam pressure and academic difficulty.',
  services: ['Study planning', 'Extension guidance'],
  contactEmail: 'academic.counselling@university.example',
  operatingHours: 'Mon-Fri, 09:00-17:00',
  waitingTime: 'First appointment in about 3 weeks (demonstration data)',
  cost: 'Free for enrolled students (demonstration data)',
  confidentialityPolicy: 'Not shared with teaching staff unless there is a risk to safety.',
  firstTenMinutes: 'A counsellor explains how sessions work and asks what has been hardest.',
  nextStep: 'Ask for an academic support appointment and mention deadlines.',
  verificationStatus: 'ILLUSTRATIVE',
  verificationLabel: 'Demonstration data - not yet verified by the university',
  zeroWaitBridge: false,
};

export const wellbeingDepartment: Department = {
  ...academicDepartment,
  id: 2,
  code: 'STUDENT_WELLBEING',
  name: 'Student Wellbeing Services',
  category: 'WELLBEING',
  categoryLabel: 'Emotional wellbeing',
  waitingTime: 'First session in 2-3 weeks',
  nextStep: 'Book a wellbeing triage call.',
};

export const mentoringDepartment: Department = {
  ...academicDepartment,
  id: 4,
  code: 'FACULTY_MENTORING',
  name: 'Faculty Mentoring',
  wait: undefined,
  waitingTime: 'No appointment needed',
  zeroWaitBridge: true,
} as Department;

export const primaryRecommendation: Recommendation = {
  department: academicDepartment,
  matchType: 'PRIMARY',
  reason: 'Selected because your concern was classified as academic pressure.',
};

export const secondaryRecommendation: Recommendation = {
  department: wellbeingDepartment,
  matchType: 'SECONDARY',
  reason: 'Your words also point to emotional wellbeing, which this team covers.',
};

export const ananyaResult: TriageResponse = {
  classification: {
    category: 'ACADEMIC_STRESS',
    categoryLabel: 'Academic pressure',
    secondaryCategory: 'WELLBEING',
    secondaryCategoryLabel: 'Emotional wellbeing',
    intent: 'FIND_SUPPORT',
    confidence: 0.91,
    tags: ['deadlines', 'sleep'],
    source: 'GEMINI',
    explanation: 'Gemini classified your words into one of eight support categories.',
  },
  routing: {
    recommendations: [primaryRecommendation, secondaryRecommendation],
    bridge: {
      department: mentoringDepartment,
      matchType: 'BRIDGE',
      reason: 'A same-day, no-appointment option while you wait for the main service.',
    },
    otherDepartments: [],
    notice: 'Two focused matches are shown. Serving details are demonstration data.',
  },
  urgent: null,
  meta: {
    classificationSource: 'GEMINI',
    aiConfigured: true,
    disclaimer: 'StudEase does not diagnose.',
  },
};

export const createdRequest: CreatedRequest = {
  requestId: 'CC-4821',
  trackingCode: 'test-tracking-code-1234567890',
  status: 'SUBMITTED',
  statusLabel: 'Submitted',
  department: academicDepartment,
  nextStep: academicDepartment.nextStep,
  createdAt: '2026-12-11T18:00:00Z',
  demonstration: false,
  timeline: [
    {
      status: 'SUBMITTED',
      label: 'Submitted',
      note: 'Request created.',
      at: '2026-12-11T18:00:00Z',
    },
  ],
  notice: 'Save both the Request ID and the tracking code.',
};

export const trackedRequest: TrackedRequest = {
  requestId: 'CC-4821',
  status: 'RECEIVED',
  statusLabel: 'Received by department',
  statusStep: 2,
  statusTotalSteps: 5,
  department: academicDepartment,
  nextStep: academicDepartment.nextStep,
  createdAt: '2026-12-11T18:00:00Z',
  updatedAt: '2026-12-11T18:30:00Z',
  demonstration: true,
  timeline: [
    {
      status: 'SUBMITTED',
      label: 'Submitted',
      note: 'Request created.',
      at: '2026-12-11T18:00:00Z',
    },
    {
      status: 'RECEIVED',
      label: 'Received by department',
      note: 'Demonstration status change. This is not a real departmental response.',
      at: '2026-12-11T18:30:00Z',
    },
  ],
  notice: 'Statuses are updated by university staff.',
};
