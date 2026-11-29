import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { renderWithProviders } from '../test/helpers';

beforeEach(() => {
  vi.stubGlobal('IntersectionObserver', class {
    observe() {}
    unobserve() {}
    disconnect() {}
  });
});

afterEach(() => vi.unstubAllGlobals());

describe('landing page navigation', () => {
  it('routes landing page login to the existing sign-in page', async () => {
    renderWithProviders(<App />);

    await userEvent.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByRole('heading', { name: 'Sign in to Planova AI' })).toBeInTheDocument();
  });

  it('routes landing page signup to the existing account creation page', async () => {
    renderWithProviders(<App />);

    await userEvent.click(screen.getByRole('button', { name: "Start Planning — It's Free" }));

    expect(await screen.findByRole('heading', { name: 'Create an account' })).toBeInTheDocument();
  });
});
