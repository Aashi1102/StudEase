import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { SiteHeader } from '../components/layout/SiteHeader';
import { PreferencesProvider } from '../context/PreferencesContext';

function renderHeader() {
  return render(
    <MemoryRouter>
      <PreferencesProvider>
        <SiteHeader />
      </PreferencesProvider>
    </MemoryRouter>,
  );
}

describe('Site header', () => {
  it('opens the mobile navigation and closes it after a choice', async () => {
    const user = userEvent.setup();
    renderHeader();

    const toggle = screen.getByRole('button', { name: /open menu/i });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');

    await user.click(toggle);
    expect(screen.getByRole('navigation', { name: 'Mobile' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /close menu/i })).toHaveAttribute('aria-expanded', 'true');

    const mobileNav = screen.getByRole('navigation', { name: 'Mobile' });
    await user.click(within(mobileNav).getByRole('link', { name: 'Departments' }));
    expect(screen.queryByRole('navigation', { name: 'Mobile' })).not.toBeInTheDocument();
  });

  it('toggles calm view and stores the preference', async () => {
    const user = userEvent.setup();
    renderHeader();

    await user.click(screen.getByRole('button', { name: 'Calm view' }));

    expect(document.documentElement.dataset.calm).toBe('true');
    expect(window.localStorage.getItem('studease.calm')).toBe('true');
    expect(screen.getByRole('button', { name: 'Calm view on' })).toHaveAttribute('aria-pressed', 'true');
  });
});
