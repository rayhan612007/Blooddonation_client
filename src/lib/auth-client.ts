import { createAuthClient } from 'better-auth/react';

const betterAuthBaseURL = (
  process.env.NEXT_PUBLIC_BETTER_AUTH_URL ||
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/api\/?$/, '') ||
  'http://localhost:5000'
).replace(/\/+$/, '');

export const authClient = createAuthClient({
  baseURL: betterAuthBaseURL,
  fetchOptions: {
    credentials: 'include',
  },
});
