'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ClipboardList,
  Droplets,
  Home,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  PlusCircle,
  RefreshCw,
  ShieldCheck,
  UserRound,
  Wallet,
} from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import type { UserRole } from '@/types/auth';
import { BrandLogo } from '@/components/layout/Navbar';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { cn } from '@/lib/utils';

const navigation: Array<{
  href: string;
  label: string;
  icon: React.ElementType;
  roles: UserRole[];
}> = [
  { href: '/dashboard', label: 'Dashboard Home', icon: LayoutDashboard, roles: ['donor', 'volunteer', 'admin'] },
  { href: '/dashboard/profile', label: 'Profile', icon: UserRound, roles: ['donor', 'volunteer', 'admin'] },
  { href: '/dashboard/my-donation-requests', label: 'My Donation Requests', icon: ClipboardList, roles: ['donor'] },
  { href: '/dashboard/create-donation-request', label: 'Create Request', icon: PlusCircle, roles: ['donor'] },
  { href: '/dashboard/all-users', label: 'All Users', icon: ShieldCheck, roles: ['admin'] },
  { href: '/dashboard/all-blood-donation-request', label: 'All Donation Requests', icon: Droplets, roles: ['admin', 'volunteer'] },
  { href: '/dashboard/funding', label: 'Funding', icon: Wallet, roles: ['donor', 'volunteer', 'admin'] },
  { href: '/', label: 'Public Home', icon: Home, roles: ['donor', 'volunteer', 'admin'] },
];

function SidebarContent({
  onNavigate,
  closeOnNavigate = false,
}: {
  onNavigate?: () => void;
  closeOnNavigate?: boolean;
}) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  if (!user) return null;

  const links = navigation.filter((item) => item.roles.includes(user.role));

  const handleLogout = async () => {
    await logout();
    onNavigate?.();
    router.replace('/login');
  };

  const avatar = user.avatar || user.image;

  return (
    <div className="flex h-full flex-col">
      <div className="border-b px-5 py-5">
        <BrandLogo />
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
        {links.map((item) => {
          const active =
            item.href === '/dashboard' || item.href === '/'
              ? pathname === item.href
              : pathname.startsWith(item.href);
          const Icon = item.icon;
          const linkClassName = cn(
            'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
            active
              ? 'bg-primary text-primary-foreground'
              : 'text-muted-foreground hover:bg-muted hover:text-foreground'
          );
          const linkContent = (
            <>
              <Icon className="h-4 w-4" />
              {item.label}
            </>
          );

          if (closeOnNavigate) {
            return (
              <SheetClose
                key={item.href}
                render={
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    className={linkClassName}
                  />
                }
              >
                {linkContent}
              </SheetClose>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={linkClassName}
            >
              {linkContent}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-3 border-t p-4">
        <div className="flex items-center gap-3 rounded-lg bg-muted/60 p-3">
          <Avatar className="h-9 w-9 border">
            {avatar ? <AvatarImage src={avatar} alt={user.name} /> : null}
            <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
              {user.name.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{user.name}</p>
            <p className="truncate text-xs capitalize text-muted-foreground">{user.role}</p>
          </div>
        </div>
        <Button
          variant="outline"
          className="w-full justify-start gap-2"
          onClick={handleLogout}
        >
          <LogOut className="h-4 w-4" />
          Log out
        </Button>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/20">
      <div className="flex flex-col items-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Loading dashboard...</p>
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading, isBlocked, hasStoredToken, isSessionDegraded, authError, refreshUser } =
    useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user && !hasStoredToken) {
      const search = typeof window !== 'undefined' ? window.location.search : '';
      const next = `${pathname || '/dashboard'}${search}`;
      router.replace(`/login?next=${encodeURIComponent(next)}`);
    }
  }, [isLoading, user, hasStoredToken, pathname, router]);

  if (isLoading) return <DashboardSkeleton />;

  if (isBlocked || user?.status === 'blocked') {
    return (
      <main className="flex min-h-screen items-center justify-center bg-muted/20 px-4">
        <Alert variant="destructive" className="max-w-lg">
          <AlertTitle>Account blocked</AlertTitle>
          <AlertDescription>
            {authError || 'Your account is blocked. Please contact an administrator.'}
          </AlertDescription>
        </Alert>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-muted/20 px-4">
        <Alert className="max-w-lg">
          <AlertTitle>Session verification is unavailable</AlertTitle>
          <AlertDescription className="space-y-3">
            <p>{authError || 'We could not verify your session. Your login has been preserved.'}</p>
            <Button
              variant="outline"
              className="gap-2"
              onClick={() => {
                void refreshUser();
              }}
            >
              <RefreshCw className="h-4 w-4" />
              Retry verification
            </Button>
          </AlertDescription>
        </Alert>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-muted/20">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r bg-background lg:block">
        <SidebarContent />
      </aside>

      <div className="lg:pl-64">
        <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          {isSessionDegraded && (
            <div className="mb-6 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              {authError}
            </div>
          )}
          {children}
        </div>
      </div>

      <div className="fixed bottom-5 right-5 z-50 lg:hidden">
        <Sheet>
          <SheetTrigger
            render={
              <Button
                size="lg"
                className="h-12 w-12 rounded-full p-0 shadow-lg"
                aria-label="Open navigation"
              />
            }
          >
            <Menu className="h-5 w-5" />
          </SheetTrigger>
          <SheetContent side="left" className="w-72 p-0">
            <SheetHeader className="sr-only">
              <SheetTitle>Dashboard navigation</SheetTitle>
              <SheetDescription>Open dashboard pages and account actions</SheetDescription>
            </SheetHeader>
            <SidebarContent closeOnNavigate />
          </SheetContent>
        </Sheet>
      </div>
    </div>
  );
}
