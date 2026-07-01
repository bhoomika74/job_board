import { render, screen } from '@testing-library/react';
import App from './App';

test('renders HireHive navbar', () => {
  render(<App />);
  const logos = screen.getAllByText(/HireHive/i);
  expect(logos.length).toBeGreaterThan(0);
});
