import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RequestCreation } from '../components/RequestCreation';
import { createRequest } from '../lib/api';
import { academicDepartment, createdRequest } from './fixtures';

vi.mock('../lib/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../lib/api')>();
  return { ...actual, createRequest: vi.fn() };
});

describe('Anonymous request creation', () => {
  beforeEach(() => {
    vi.mocked(createRequest).mockReset();
  });

  it('creates a request and shows the one-time tracking code', async () => {
    vi.mocked(createRequest).mockResolvedValue(createdRequest);
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <RequestCreation
          department={academicDepartment}
          category="ACADEMIC_STRESS"
          categoryLabel="Academic pressure"
        />
      </MemoryRouter>,
    );

    await user.click(screen.getByRole('button', { name: /create request for academic counselling/i }));

    await waitFor(() => expect(screen.getByText('CC-4821')).toBeInTheDocument());
    expect(screen.getByText('test-tracking-code-1234567890')).toBeInTheDocument();
    expect(screen.getByText(/shown once/i)).toBeInTheDocument();
    expect(createRequest).toHaveBeenCalledWith(1, 'ACADEMIC_STRESS');
  });

  it('keeps the tracking code out of browser storage', async () => {
    vi.mocked(createRequest).mockResolvedValue(createdRequest);
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <RequestCreation
          department={academicDepartment}
          category="ACADEMIC_STRESS"
          categoryLabel="Academic pressure"
        />
      </MemoryRouter>,
    );

    await user.click(screen.getByRole('button', { name: /create request for academic counselling/i }));
    await waitFor(() => expect(screen.getByText('CC-4821')).toBeInTheDocument());

    expect(JSON.stringify(window.localStorage)).not.toContain(createdRequest.trackingCode);
  });

  it('shows an error when the API fails', async () => {
    vi.mocked(createRequest).mockRejectedValue(new Error('offline'));
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <RequestCreation
          department={academicDepartment}
          category="ACADEMIC_STRESS"
          categoryLabel="Academic pressure"
        />
      </MemoryRouter>,
    );

    await user.click(screen.getByRole('button', { name: /create request for academic counselling/i }));
    expect(await screen.findByRole('alert')).toBeInTheDocument();
  });
});
