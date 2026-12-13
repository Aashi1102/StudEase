import { render, screen } from '@testing-library/react';
import { useEffect } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import SupportPage from '../pages/SupportPage';
import { JourneyProvider, useJourney } from '../context/JourneyContext';
import { ananyaResult } from './fixtures';
import type { TriageResponse } from '../types/api';

function Seed({ result = ananyaResult }: { result?: TriageResponse }) {
  const { setResult } = useJourney();
  useEffect(() => {
    setResult(
      { primaryConcern: 'ACADEMIC_STRESS', concernText: 'Assignments and sleep', intensity: 4, immediateDanger: false },
      result,
    );
  }, [setResult, result]);
  return <SupportPage />;
}

const urgentResult: TriageResponse = {
  ...ananyaResult,
  classification: {
    ...ananyaResult.classification,
    category: 'SAFETY',
    categoryLabel: 'Immediate safety',
    source: 'URGENT_OVERRIDE',
  },
  routing: { recommendations: [], bridge: null, otherDepartments: [], notice: 'Paused for safety.' },
  urgent: {
    title: 'Your safety comes first',
    message: 'You told us that you may be in immediate danger.',
    steps: ['Call 112 now.', 'Tell someone nearby.'] as string[],
    emergencyNumber: '112',
    crisisHelplineName: 'Tele-MANAS',
    crisisHelplineNumber: '14416',
    urgentDepartment: null,
    notice: 'StudEase cannot send help to you.',
  },
};

describe('Support recommendations', () => {
  it('renders two focused matches, the bridge and the next steps', () => {
    render(
      <MemoryRouter initialEntries={['/support']}>
        <JourneyProvider>
          <Seed />
        </JourneyProvider>
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: 'Academic Counselling' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Student Wellbeing Services' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Faculty Mentoring' })).toBeInTheDocument();
    expect(screen.getByText(/91% match confidence/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /help me say it/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /get an anonymous request id/i })).toBeInTheDocument();
    expect(screen.getByText(/you rated the weight as 4 of 5/i)).toBeInTheDocument();
  });

  it('replaces recommendations with urgent steps after a safety signal', () => {
    render(
      <MemoryRouter initialEntries={['/support']}>
        <JourneyProvider>
          <Seed result={urgentResult} />
        </JourneyProvider>
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: 'Your safety comes first' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /call 112/i })).toHaveAttribute('href', 'tel:112');
    expect(screen.queryByRole('heading', { name: /help me say it/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /get an anonymous request id/i })).not.toBeInTheDocument();
  });
});
