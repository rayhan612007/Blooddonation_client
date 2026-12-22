'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/providers/AuthProvider';
import { AuthShell } from '@/components/auth/AuthShell';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

function safeNext(value: string | null): string {
  if (
    !value ||
    !value.startsWith('/') ||
    value.startsWith('//') ||
    value.includes('\\') ||
    /[\u0000-\u001f]/.test(value)
  ) {
    return '/dashboard';
  }
  return value;
}

export default function LoginPage() {
  const { login, user, isLoading, isBlocked, authError } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [nextPath] = useState(() => {
    if (typeof window === 'undefined') return '/dashboard';
    const requested = new URLSearchParams(window.location.search).get('next');
    return safeNext(requested);
  });

  useEffect(() => {
    if (!isLoading && user) {
      router.replace(
        user.status === 'blocked' &&
          user.role === 'donor' &&
          !nextPath.startsWith('/donation-requests/')
          ? '/donation-requests'
          : nextPath
      );
    }
  }, [isLoading, user, nextPath, router]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const loggedInUser = await login(email.trim(), password);
      toast.success('Welcome back!');
      router.replace(
        loggedInUser.status === 'blocked' &&
          loggedInUser.role === 'donor' &&
          !nextPath.startsWith('/donation-requests/')
          ? '/donation-requests'
          : nextPath
      );
    } catch (loginError) {
      const message =
        loginError instanceof Error ? loginError.message : 'Unable to log in';
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const formError = error || authError;

  return (
    <AuthShell>
      <Card className="w-full max-w-md rounded-3xl border-border/70 p-1 shadow-xl sm:p-2">
        <CardHeader className="space-y-1 px-5 pt-5 sm:px-6 sm:pt-6">
          <CardTitle className="text-2xl font-bold">Log in</CardTitle>
          <CardDescription>Access your blood donation dashboard</CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            {(isBlocked || formError) && (
              <Alert variant="destructive">
                <AlertDescription>{formError || 'This account is blocked.'}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="login-email">Email</Label>
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="login-password">Password</Label>
              <div className="relative">
                <Input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  className="pr-10"
                  required
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-sm p-1 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </CardContent>

          <CardFooter className="mt-6 flex flex-col gap-4">
            <Button type="submit" className="w-full" disabled={submitting || isLoading}>
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {submitting ? 'Logging in...' : 'Log in'}
            </Button>
            <p className="text-sm text-muted-foreground">
              New here?{' '}
              <Link href="/register" className="font-medium text-primary hover:underline">
                Create an account
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </AuthShell>
  );
}
