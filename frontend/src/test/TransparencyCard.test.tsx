import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TransparencyCard } from '../components/TransparencyCard';
import { primaryRecommendation } from './fixtures';

describe('Transparency card', () => {
  it('shows the practical facts a student needs before approaching', () => {
    render(<TransparencyCard recommendation={primaryRecommendation} selected={false} onSelect={() => {}} />);

    expect(screen.getByRole('heading', { name: 'Academic Counselling' })).toBeInTheDocument();
    expect(screen.getByText(/first appointment in about 3 weeks/i)).toBeInTheDocument();
    expect(screen.getByText(/free for enrolled students/i)).toBeInTheDocument();
    expect(screen.getByText(/not shared with teaching staff/i)).toBeInTheDocument();
    expect(screen.getByText(/mon-fri, 09:00-17:00/i)).toBeInTheDocument();
    expect(screen.getByText(/your first 10 minutes/i)).toBeInTheDocument();
    expect(screen.getByText(/a counsellor explains how sessions work/i)).toBeInTheDocument();
    expect(screen.getByText(/ask for an academic support appointment/i)).toBeInTheDocument();
    expect(screen.getAllByText(/demonstration data/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/why this team/i)).toBeInTheDocument();
  });

  it('lets the student choose the team for the message', async () => {
    const onSelect = vi.fn();
    const user = userEvent.setup();
    render(<TransparencyCard recommendation={primaryRecommendation} selected={false} onSelect={onSelect} />);

    await user.click(screen.getByRole('button', { name: /use this team/i }));

    expect(onSelect).toHaveBeenCalledWith(1);
  });

  it('marks the chosen card', () => {
    render(<TransparencyCard recommendation={primaryRecommendation} selected onSelect={() => {}} />);

    expect(screen.getByRole('button', { name: /selected for your message/i })).toBeInTheDocument();
  });
});
