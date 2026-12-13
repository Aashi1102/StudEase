export type ConcernCategory =
  | 'ACADEMIC_STRESS'
  | 'WELLBEING'
  | 'FINANCIAL'
  | 'ACCOMMODATION'
  | 'PERSONAL'
  | 'HEALTH'
  | 'CAREER'
  | 'OTHER';

export type VerificationStatus = 'ILLUSTRATIVE' | 'VERIFIED' | 'NEEDS_UPDATE';

export type RequestStatus =
  | 'SUBMITTED'
  | 'RECEIVED'
  | 'IN_PROGRESS'
  | 'ACTION_REQUIRED'
  | 'RESOLVED';

export type ClassificationSource = 'GEMINI' | 'KEYWORD_FALLBACK' | 'URGENT_OVERRIDE';

export interface Department {
  id: number;
  code: string;
  name: string;
  category: ConcernCategory;
  categoryLabel: string;
  description: string;
  services: string[];
  contactEmail?: string;
  contactPhone?: string;
  operatingHours: string;
  waitingTime: string;
  cost: string;
  confidentialityPolicy: string;
  firstTenMinutes: string;
  nextStep: string;
  verificationStatus: VerificationStatus;
  verificationLabel: string;
  zeroWaitBridge: boolean;
}

export interface Recommendation {
  department: Department;
  matchType: 'PRIMARY' | 'SECONDARY' | 'BRIDGE';
  reason: string;
}

export interface Routing {
  recommendations: Recommendation[];
  bridge: Recommendation | null;
  otherDepartments: Department[];
  notice: string;
}

export interface Classification {
  category: string;
  categoryLabel: string;
  secondaryCategory?: string;
  secondaryCategoryLabel?: string;
  intent: string;
  confidence: number;
  tags: string[];
  source: ClassificationSource;
  explanation: string;
}

export interface UrgentGuidance {
  title: string;
  message: string;
  steps: string[];
  emergencyNumber: string;
  crisisHelplineName: string;
  crisisHelplineNumber: string;
  urgentDepartment: Department | null;
  notice: string;
}

export interface TriageMeta {
  classificationSource: string;
  aiConfigured: boolean;
  disclaimer: string;
}

export interface TriageResponse {
  classification: Classification;
  routing: Routing;
  urgent: UrgentGuidance | null;
  meta: TriageMeta;
}

export interface TriageRequest {
  primaryConcern: ConcernCategory | null;
  concernText?: string;
  intensity?: number;
  immediateDanger: boolean;
}

export interface DepartmentList {
  items: Department[];
  notice: string;
}

export interface StatusEvent {
  status: RequestStatus;
  label: string;
  note: string;
  at: string;
}

export interface CreatedRequest {
  requestId: string;
  trackingCode: string;
  status: RequestStatus;
  statusLabel: string;
  department: Department;
  nextStep: string;
  createdAt: string;
  demonstration: boolean;
  timeline: StatusEvent[];
  notice: string;
}

export interface TrackedRequest {
  requestId: string;
  status: RequestStatus;
  statusLabel: string;
  statusStep: number;
  statusTotalSteps: number;
  department: Department;
  nextStep: string;
  createdAt: string;
  updatedAt: string;
  demonstration: boolean;
  timeline: StatusEvent[];
  notice: string;
}

export interface ApiErrorBody {
  timestamp?: string;
  status: number;
  error?: string;
  message: string;
  path?: string;
  fieldErrors?: { field: string; message: string }[];
}
