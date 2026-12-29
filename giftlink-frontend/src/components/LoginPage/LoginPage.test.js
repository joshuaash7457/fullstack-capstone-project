import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../../context/AuthContext';
import LoginPage from './LoginPage';

const renderAndSubmit = () => {
  render(<MemoryRouter><AuthProvider><LoginPage /></AuthProvider></MemoryRouter>);
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'ada@example.com' } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'correct-horse' } });
  fireEvent.click(screen.getByRole('button', { name: 'Log in' }));
};

afterEach(() => sessionStorage.clear());

test('stores the session after a successful login', async () => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: true, status: 200, json: async () => ({ authtoken: 'abc', userName: 'Ada' }),
  });
  renderAndSubmit();
  await waitFor(() => expect(sessionStorage.getItem('auth-token')).toBe('abc'));
  expect(global.fetch.mock.calls[0][1].method).toBe('POST');
});

test('shows the error when login fails', async () => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: false, status: 401, json: async () => ({ error: 'Incorrect email or password' }),
  });
  renderAndSubmit();
  expect(await screen.findByRole('alert')).toHaveTextContent('Incorrect email or password');
});
