import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { MessageComposer } from '../components/MessageComposer';
import { academicDepartment } from './fixtures';

describe('Help me say it composer', () => {
  it('prepares an editable message and never sends it', () => {
    render(
      <MessageComposer department={academicDepartment} categoryLabel="Academic pressure" requestId="CC-4821" />,
    );

    const body = screen.getByLabelText('Message') as HTMLTextAreaElement;
    expect(body.value).toContain('academic workload');
    expect(body.value).toContain('My StudEase reference is CC-4821');
    expect(screen.getByLabelText('Subject')).toHaveValue('Request for academic support');
    expect(screen.getByText(/studease never sends email/i)).toBeInTheDocument();
  });

  it('disables the email handoff when the contact is unverified', () => {
    render(<MessageComposer department={academicDepartment} categoryLabel="Academic pressure" />);

    expect(screen.getByRole('button', { name: /email link not available/i })).toBeDisabled();
    expect(screen.queryByRole('link', { name: /open in email app/i })).not.toBeInTheDocument();
  });

  it('copies the edited message', async () => {
    const user = userEvent.setup();
    render(<MessageComposer department={academicDepartment} categoryLabel="Academic pressure" />);

    const body = screen.getByLabelText('Message');
    await user.clear(body);
    await user.type(body, 'My edited message.');
    await user.click(screen.getByRole('button', { name: /copy message/i }));

    expect(await navigator.clipboard.readText()).toContain('My edited message.');
    expect(await screen.findByRole('button', { name: /copied/i })).toBeInTheDocument();
  });
});
