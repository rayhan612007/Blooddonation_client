'use client';

import React, { Suspense, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Loader2, RefreshCw, ShieldAlert } from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import type { UserRole } from '@/types/auth';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

function AuthSpinner() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="flex flex-col items-center gap-3 text-muted-foreground">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm font-medium">Verifying session...</p>
      </div>
    </div>
  );
}

function PrivateRouteInner({
  children,
  allowedRoles,
  allowBlockedDonor = false,
}: {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
  allowBlockedDonor?: boolean;
}) {
  const { user, isLoading, isBlocked, hasStoredToken, isSessionDegraded, authError, refreshUser } =
    useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const isRoleDenied = Boolean(
    !isLoading && user && allowedRoles && !allowedRoles.includes(user.role)
  );

  useEffect(() => {
    if (!isLoading && !user && !isBlocked && !hasStoredToken) {
      const search = typeof window !== 'undefined' ? window.location.search : '';
      const next = pathname && pathname !== '/' ? `${pathname}${search}` : '/dashboard';
      router.replace(`/login?next=${encodeURIComponent(next)}`);
    }
  }, [isLoading, user, isBlocked, hasStoredToken, pathname, router]);

  if (isLoading) {
    return <AuthSpinner />;
  }

  const blockedUserDenied =
    user?.status === 'blocked' &&
    !(allowBlockedDonor && user.role === 'donor');

  if (isBlocked || blockedUserDenied) {
    return (
      <div className="mx-auto max-w-lg p-6 text-center">
        <h1 className="text-xl font-semibold">Account blocked</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {authError || 'Your account is blocked. Please contact an administrator.'}
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg p-6 text-center">
        <ShieldAlert className="mx-auto h-9 w-9 text-amber-600" />
        <h1 className="mt-3 text-xl font-semibold">Session verification is unavailable</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {authError || 'We could not verify your session. Your login has been preserved.'}
        </p>
        <button
          type="button"
          className={buttonVariants({ className: 'mt-4 gap-2' })}
          onClick={() => {
            void refreshUser();
          }}
        >
          <RefreshCw className="h-4 w-4" />
          Retry verification
        </button>
      </div>
    );
  }

  if (isRoleDenied) {
    return (
      <div className="mx-auto max-w-lg py-12">
        <Card className="border-destructive/30 shadow-sm">
          <CardContent className="flex flex-col items-center gap-3 p-8 text-center">
            <ShieldAlert className="h-10 w-10 text-destructive" />
            <p className="text-xs font-semibold uppercase tracking-widest text-destructive">
              403 — Access Denied
            </p>
            <h1 className="text-xl font-bold">Insufficient Permissions</h1>
            <p className="text-sm text-muted-foreground">
              Your role (<span className="capitalize font-medium">{user.role}</span>) does
              not have access to this page.
            </p>
            <Link
              href="/dashboard"
              className={buttonVariants({ variant: 'outline', className: 'mt-2' })}
            >
              Back to Dashboard
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <>
      {isSessionDegraded && (
        <div className="mx-auto max-w-6xl px-4 pt-4">
          <div className="rounded-lg border border-amber-300/60 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:border-amber-700/50 dark:text-amber-200">
            {authError}
          </div>
        </div>
      )}
      {children}
    </>
  );
}

export function PrivateRoute({
  children,
  allowedRoles,
  allowBlockedDonor = false,
}: {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
  allowBlockedDonor?: boolean;
}) {
  return (
    <Suspense fallback={<AuthSpinner />}>
      <PrivateRouteInner
        allowedRoles={allowedRoles}
        allowBlockedDonor={allowBlockedDonor}
      >
        {children}
      </PrivateRouteInner>
    </Suspense>
  );
}

export default PrivateRoute;
