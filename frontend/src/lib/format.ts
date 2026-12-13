export function formatDateTime(value?: string): string {
  if (!value) {
    return 'Not available';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return 'Not available';
  }
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function sourceLabel(source: string): string {
  if (source === 'GEMINI') {
    return 'Matched with Gemini';
  }
  if (source === 'URGENT_OVERRIDE') {
    return 'Urgent safety override';
  }
  return 'Matched with local keywords';
}

export function verificationTone(status: string): 'caution' | 'verified' {
  return status === 'VERIFIED' ? 'verified' : 'caution';
}

export async function copyText(value: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    return false;
  }
}
