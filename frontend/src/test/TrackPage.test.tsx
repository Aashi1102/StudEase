import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import TrackPage from '../pages/TrackPage';
import { PresenterKeyProvider } from '../context/PresenterKeyContext';
import { trackRequest } from '../lib/api';
import { trackedRequest } from './fixtures';

vi.mock('../lib/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../lib/api')>();
  return {
    ...actual,
    trackRequest: vi.fn(),
    demoUpdateStatus: vi.fn(),
    apiMessage: vi.fn(() => 'We could not find a request with that ID and tracking code.'),
  };
});

function renderPage() {
  return render(
    <MemoryRouter>
      <PresenterKeyProvider>
        <TrackPage />
      </PresenterKeyProvider>
    </MemoryRouter>,
  );
}

describe('Request tracking', () => {
  beforeEach(() => {
    vi.mocked(trackRequest).mockReset();
  });

  it('validates both fields before calling the API', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.type(screen.getByLabelText('Request ID'), 'abc');
    await user.click(screen.getByRole('button', { name: /check status/i }));

    expect(screen.getByText(/use the id from your request/i)).toBeInTheDocument();
    expect(screen.getByText(/paste the full tracking code/i)).toBeInTheDocument();
    expect(trackRequest).not.toHaveBeenCalled();
  });

  it('shows the status timeline for a valid reference', async () => {
    vi.mocked(trackRequest).mockResolvedValue(trackedRequest);
    const user = userEvent.setup();
    renderPage();

    await user.type(screen.getByLabelText('Request ID'), 'CC-4821');
    await user.type(screen.getByLabelText('Tracking code'), 'test-tracking-code-1234567890');
    await user.click(screen.getByRole('button', { name: /check status/i }));

    await waitFor(() => expect(screen.getByRole('heading', { name: /received by department/i })).toBeInTheDocument());
    expect(screen.getByText(/stage 2 of 5/i)).toBeInTheDocument();
    expect(screen.getByText(/demonstration request/i)).toBeInTheDocument();
    expect(screen.getByText(/demonstration status change/i)).toBeInTheDocument();
    expect(trackRequest).toHaveBeenCalledWith('CC-4821', 'test-tracking-code-1234567890');
  });

  it('shows a safe message when the lookup fails', async () => {
    vi.mocked(trackRequest).mockRejectedValue(new Error('not found'));
    const user = userEvent.setup();
    renderPage();

    await user.type(screen.getByLabelText('Request ID'), 'CC-1234');
    await user.type(screen.getByLabelText('Tracking code'), 'aaaaaaaaaaaaaaaaaaaaaa');
    await user.click(screen.getByRole('button', { name: /check status/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/could not find a request/i);
  });
});
