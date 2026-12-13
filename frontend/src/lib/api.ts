import axios, { AxiosError } from 'axios';
import type {
  ApiErrorBody,
  CreatedRequest,
  Department,
  DepartmentList,
  RequestStatus,
  TrackedRequest,
  TriageRequest,
  TriageResponse,
} from '../types/api';

export const PRESENTER_KEY_STORAGE = 'studease.presenterKey';

const baseURL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080';

export const api = axios.create({
  baseURL,
  timeout: 20000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const key = safeSessionGet(PRESENTER_KEY_STORAGE);
  if (key) {
    config.headers.set('X-Demo-Key', key);
  }
  return config;
});

function safeSessionGet(key: string): string | null {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

export function apiMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<ApiErrorBody>;
    if (axiosError.code === 'ECONNABORTED') {
      return 'The service took too long to answer. Please try again.';
    }
    if (!axiosError.response) {
      return 'We could not reach StudEase. Check your connection and try again.';
    }
    if (axiosError.response.status === 429) {
      return 'Too many attempts in a short time. Please wait a minute and try again.';
    }
    const body = axiosError.response.data;
    if (body?.fieldErrors?.length) {
      return body.fieldErrors.map((issue) => issue.message).join(' ');
    }
    if (body?.message) {
      return body.message;
    }
  }
  return 'Something went wrong. Please try again.';
}

export async function postTriage(payload: TriageRequest): Promise<TriageResponse> {
  const { data } = await api.post<TriageResponse>('/api/v1/triage', payload);
  return data;
}

export async function fetchDepartments(): Promise<DepartmentList> {
  const { data } = await api.get<DepartmentList>('/api/v1/departments');
  return data;
}

export async function fetchDepartment(id: number | string): Promise<Department> {
  const { data } = await api.get<Department>(`/api/v1/departments/${id}`);
  return data;
}

export async function createRequest(departmentId: number, category: string): Promise<CreatedRequest> {
  const { data } = await api.post<CreatedRequest>('/api/v1/requests', { departmentId, category });
  return data;
}

export async function trackRequest(requestId: string, trackingCode: string): Promise<TrackedRequest> {
  const { data } = await api.post<TrackedRequest>('/api/v1/requests/track', { requestId, trackingCode });
  return data;
}

export async function demoUpdateStatus(requestId: string, status: RequestStatus): Promise<TrackedRequest> {
  const { data } = await api.patch<TrackedRequest>(`/api/v1/demo/requests/${requestId}/status`, { status });
  return data;
}
