import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from '../App';

describe('App M1 foundation shell', () => {
  it('renders AXIOM ZERO branding and navigation', async () => {
    render(<App />);
    expect(screen.getByText('AXIOM ZERO')).toBeInTheDocument();
    expect(await screen.findByText(/M1 Foundation Shell/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Home' })).toBeInTheDocument();
  });
});
