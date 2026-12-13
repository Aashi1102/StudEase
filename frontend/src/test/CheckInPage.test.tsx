import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import CheckInPage from '../pages/CheckInPage';
import { JourneyProvider } from '../context/JourneyContext';
import { postTriage } from '../lib/api';
import { ananyaResult } from './fixtures';

vi.mock('../lib/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../lib/api')>();
  return { ...actual, postTriage: vi.fn() };
});

function renderPage() {
  return render(
    <MemoryRouter>
      <JourneyProvider>
        <CheckInPage />
      </JourneyProvider>
    </MemoryRouter>,
  );
}

describe('Calm check-in', () => {
  beforeEach(() => {
    vi.mocked(postTriage).mockReset();
    vi.mocked(postTriage).mockResolvedValue(ananyaResult);
  });

  it('asks for a card or some words before it calls the API', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole('button', { name: /find support/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(/choose a card or write a few words/i);
    expect(postTriage).not.toHaveBeenCalled();
  });

  it('submits the selected card without personal information', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole('button', { name: /academic pressure/i }));
    await user.click(screen.getByRole('button', { name: /find support/i }));

    await waitFor(() => expect(postTriage).toHaveBeenCalledTimes(1));
    expect(postTriage).toHaveBeenCalledWith({
      primaryConcern: 'ACADEMIC_STRESS',
      concernText: undefined,
      intensity: 3,
      immediateDanger: false,
    });
  });

  it('sends free text when the student writes something', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole('button', { name: /emotional wellbeing/i }));
    await user.type(
      screen.getByLabelText(/tell us a little more/i),
      'I cannot sleep and the work is piling up.',
    );
    await user.click(screen.getByRole('button', { name: /find support/i }));

    await waitFor(() => expect(postTriage).toHaveBeenCalledTimes(1));
    expect(postTriage).toHaveBeenCalledWith(
      expect.objectContaining({
        primaryConcern: 'WELLBEING',
        concernText: 'I cannot sleep and the work is piling up.',
        immediateDanger: false,
      }),
    );
  });

  it('can flag immediate danger without choosing a card', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByLabelText(/i may be in immediate danger/i));
    await user.click(screen.getByRole('button', { name: /find support/i }));

    await waitFor(() => expect(postTriage).toHaveBeenCalledWith(
      expect.objectContaining({ immediateDanger: true, primaryConcern: null }),
    ));
  });
});
