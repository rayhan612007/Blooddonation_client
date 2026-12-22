'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  ClipboardList,
  DollarSign,
  Droplets,
  Loader2,
  PlusCircle,
  UserRound,
  Users,
} from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import { apiRequest, getApiErrorMessage } from '@/lib/api';
import { DashboardStats, DonationRequest, DonationStatus } from '@/types';
import { DonationRequestsTable } from '@/components/dashboard/DonationRequestsTable';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface DonorDashboardStats {
  totalRequests: number;
  statusBreakdown: Record<DonationStatus, number>;
  recentRequests: DonationRequest[];
}

export default function DashboardHomePage() {
  const { user } = useAuth();
  const [donorData, setDonorData] = useState<DonorDashboardStats | null>(null);
  const [adminStats, setAdminStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!user) return;
    let active = true;

    async function load() {
      try {
        setLoadError('');
        if (user?.role === 'admin' || user?.role === 'volunteer') {
          const statsData = await apiRequest<DashboardStats>('/dashboard/stats');
          if (active) setAdminStats(statsData);
        } else {
          const donorStats = await apiRequest<DonorDashboardStats>('/dashboard/stats');
          if (active) setDonorData(donorStats);
        }
      } catch (error) {
        if (active) {
          setLoadError(getApiErrorMessage(error, 'Unable to load dashboard data'));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [user, reloadKey]);

  if (!user) return null;

  const refreshDashboard = () => {
    setLoading(true);
    setReloadKey((key) => key + 1);
  };

  if (user.role === 'donor') {
    const quickActions = [
      {
        href: '/donation-requests',
        label: 'Browse requests',
        description: 'Find people who need a donor',
        icon: Droplets,
      },
      {
        href: '/dashboard/profile',
        label: 'Update profile',
        description: 'Keep your details up to date',
        icon: UserRound,
      },
      {
        href: '/dashboard/my-donation-requests',
        label: 'My requests',
        description: 'Manage your donation requests',
        icon: ClipboardList,
      },
    ];

    return (
      <div className="w-full space-y-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Your dashboard
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
              Welcome back, {user.name}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Here&apos;s what&apos;s happening with your blood donation activity.
            </p>
          </div>
          {user.status === 'active' && (
            <Link
              href="/dashboard/create-donation-request"
              className={buttonVariants({ className: 'w-full shrink-0 gap-2 sm:w-auto' })}
            >
              <PlusCircle className="h-4 w-4" />
              New request
            </Link>
          )}
        </div>

        <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,3fr)_minmax(240px,1fr)]">
          <div className="min-w-0 space-y-5">
            {loading ? (
              <Card className="shadow-xs">
                <CardContent className="flex min-h-48 items-center justify-center p-6">
                  <Loader2 className="h-7 w-7 animate-spin text-primary" />
                </CardContent>
              </Card>
            ) : loadError ? (
              <Card className="shadow-xs">
                <CardContent className="flex min-h-48 flex-col items-center justify-center gap-3 p-6 text-center">
                  <p className="text-sm text-destructive">{loadError}</p>
                  <Button variant="outline" onClick={refreshDashboard}>
                    Try again
                  </Button>
                </CardContent>
              </Card>
            ) : donorData?.recentRequests.length ? (
              <Card className="min-w-0 shadow-xs">
                <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                  <div>
                    <CardDescription className="text-xs font-semibold uppercase tracking-[0.16em]">
                      Your activity
                    </CardDescription>
                    <CardTitle className="mt-1 text-xl">My recent donation requests</CardTitle>
                  </div>
                  <p className="text-xs text-muted-foreground">Latest 3 requests</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <DonationRequestsTable
                    requests={donorData.recentRequests}
                    mode="donor"
                    compact
                    onUpdated={refreshDashboard}
                  />
                  <div className="flex justify-center border-t pt-4">
                    <Link href="/dashboard/my-donation-requests" className={buttonVariants({ className: 'gap-2' })}>
                      View my all request
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="min-w-0 shadow-xs">
                <CardContent className="flex min-h-56 flex-col items-center justify-center gap-3 px-5 text-center">
                  <p className="font-medium">There is no donation request yet.</p>
                  <p className="max-w-md text-sm text-muted-foreground">
                    Your requests will appear here after you create one.
                  </p>
                  {user.status === 'active' && (
                    <Link
                      href="/dashboard/create-donation-request"
                      className={buttonVariants({ variant: 'outline', className: 'mt-1 gap-2' })}
                    >
                      <PlusCircle className="h-4 w-4" />
                      Create new request
                    </Link>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          <Card className="h-fit shadow-xs">
            <CardHeader>
              <CardDescription className="text-xs font-semibold uppercase tracking-[0.16em]">
                Quick actions
              </CardDescription>
              <CardTitle className="mt-1 text-xl">Make a difference</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1">
              {quickActions.map((action) => {
                const Icon = action.icon;
                return (
                  <Link
                    key={action.href}
                    href={action.href}
                    className="group flex items-center gap-3 border-t py-4 first:border-t-0 first:pt-0 last:pb-0"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold">{action.label}</span>
                      <span className="mt-0.5 block text-xs text-muted-foreground">
                        {action.description}
                      </span>
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-foreground" />
                  </Link>
                );
              })}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const statusSummary = [
    { label: 'Pending', value: adminStats?.statusBreakdown.pending || 0, color: 'bg-amber-500' },
    { label: 'In Progress', value: adminStats?.statusBreakdown.inprogress || 0, color: 'bg-sky-500' },
    { label: 'Done', value: adminStats?.statusBreakdown.done || 0, color: 'bg-emerald-500' },
    { label: 'Canceled', value: adminStats?.statusBreakdown.canceled || 0, color: 'bg-rose-500' },
  ];

  const adminActions = [
    ...(user.role === 'admin'
      ? [{ href: '/dashboard/all-users', label: 'Manage users', description: 'Roles, status, and access', icon: Users }]
      : []),
    { href: '/dashboard/all-blood-donation-request', label: 'All donation requests', description: 'Review and coordinate requests', icon: Droplets },
    { href: '/dashboard/funding', label: 'Funding overview', description: 'Track community contributions', icon: DollarSign },
    { href: '/dashboard/profile', label: 'My profile', description: 'Update your account details', icon: UserRound },
  ];

  return (
    <div className="w-full space-y-8">
      <Card className="relative overflow-hidden rounded-3xl border-0 bg-slate-950 text-white shadow-[0_20px_50px_rgba(15,23,42,0.18)]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(600px_260px_at_10%_10%,rgba(244,63,94,0.35),transparent_60%),radial-gradient(420px_220px_at_90%_20%,rgba(56,189,248,0.16),transparent_60%)]" />
        <CardContent className="relative flex flex-col gap-5 p-5 sm:flex-row sm:items-end sm:justify-between sm:p-8">
          <div className="space-y-3">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-rose-100">
              <Droplets className="h-3.5 w-3.5" />
              {user.role} dashboard
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Welcome back, {user.name}!
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
                Monitor donors, funding, and blood donation requests across Bangladesh from one place.
              </p>
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-200 backdrop-blur">
            <p className="text-xs uppercase tracking-[0.14em] text-slate-400">Platform status</p>
            <p className="mt-1 font-semibold">Operations overview live</p>
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="flex min-h-[240px] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : adminStats ? (
        <>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            <Card className="rounded-3xl border-border/70 bg-white/85 shadow-[0_8px_30px_rgba(15,23,42,0.05)]">
              <CardHeader className="flex flex-row items-start justify-between pb-2">
                <div>
                  <CardDescription className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Total Users</CardDescription>
                  <CardTitle className="mt-2 text-base font-medium text-muted-foreground">Registered donors & members</CardTitle>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/10">
                  <Users className="h-5 w-5" />
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-extrabold tracking-tight text-foreground">
                  {adminStats.totalUsers.toLocaleString()}
                </p>
                <p className="mt-2 text-xs text-muted-foreground">People connected to the platform</p>
              </CardContent>
            </Card>

            <Card className="rounded-3xl border-border/70 bg-white/85 shadow-[0_8px_30px_rgba(15,23,42,0.05)]">
              <CardHeader className="flex flex-row items-start justify-between pb-2">
                <div>
                  <CardDescription className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Total Funding</CardDescription>
                  <CardTitle className="mt-2 text-base font-medium text-muted-foreground">Community contributions</CardTitle>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200">
                  <DollarSign className="h-5 w-5" />
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-extrabold tracking-tight text-foreground">
                  ${adminStats.totalFunding.toLocaleString()}
                </p>
                <p className="mt-2 text-xs text-muted-foreground">Funds raised to support operations</p>
              </CardContent>
            </Card>

            <Card className="rounded-3xl border-border/70 bg-white/85 shadow-[0_8px_30px_rgba(15,23,42,0.05)] sm:col-span-2 xl:col-span-1">
              <CardHeader className="flex flex-row items-start justify-between pb-2">
                <div>
                  <CardDescription className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Total Requests</CardDescription>
                  <CardTitle className="mt-2 text-base font-medium text-muted-foreground">Blood donation requests</CardTitle>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-100 text-primary ring-1 ring-rose-200">
                  <Droplets className="h-5 w-5" />
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-extrabold tracking-tight text-foreground">
                  {adminStats.totalDonationRequests.toLocaleString()}
                </p>
                <p className="mt-2 text-xs text-muted-foreground">Requests created across the platform</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 xl:grid-cols-3">
            <Card className="rounded-3xl border-border/70 bg-white/85 shadow-[0_8px_30px_rgba(15,23,42,0.05)] xl:col-span-2">
              <CardHeader>
                <CardTitle className="text-lg tracking-tight">Donation request trends</CardTitle>
                <CardDescription>
                  Daily, weekly, and monthly blood donation requests
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="daily">
                  <TabsList className="no-scrollbar mb-4 flex max-w-full overflow-x-auto">
                    <TabsTrigger value="daily">Daily</TabsTrigger>
                    <TabsTrigger value="weekly">Weekly</TabsTrigger>
                    <TabsTrigger value="monthly">Monthly</TabsTrigger>
                  </TabsList>

                  {(['daily', 'weekly', 'monthly'] as const).map((period) => (
                    <TabsContent
                      key={period}
                      value={period}
                      className="h-[220px] w-full min-w-0 flex-none sm:h-[280px]"
                    >
                      <div className="h-full w-full min-w-0">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={adminStats.charts[period]}>
                            <CartesianGrid
                              strokeDasharray="3 3"
                              stroke="#e2e8f0"
                              vertical={false}
                            />
                            <XAxis
                              dataKey="label"
                              fontSize={12}
                              tickLine={false}
                              axisLine={false}
                            />
                            <YAxis
                              allowDecimals={false}
                              fontSize={12}
                              tickLine={false}
                              axisLine={false}
                            />
                            <Tooltip cursor={{ fill: 'rgba(244,63,94,0.06)' }} />
                            <Bar dataKey="requests" fill="#e11d48" radius={[8, 8, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </TabsContent>
                  ))}
                </Tabs>
              </CardContent>
            </Card>

            <Card className="rounded-3xl border-border/70 bg-white/85 shadow-[0_8px_30px_rgba(15,23,42,0.05)]">
              <CardHeader>
                <CardTitle className="text-lg tracking-tight">Status overview</CardTitle>
                <CardDescription>Current request pipeline</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="h-[200px] sm:h-[220px]">
                  <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                    <BarChart
                      data={[
                        { status: 'Pending', count: adminStats.statusBreakdown.pending || 0 },
                        { status: 'In progress', count: adminStats.statusBreakdown.inprogress || 0 },
                        { status: 'Done', count: adminStats.statusBreakdown.done || 0 },
                        { status: 'Canceled', count: adminStats.statusBreakdown.canceled || 0 },
                      ]}
                      margin={{ left: -10, right: 0, top: 5, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                      <XAxis dataKey="status" fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis allowDecimals={false} fontSize={12} tickLine={false} axisLine={false} />
                      <Tooltip cursor={{ fill: 'rgba(244,63,94,0.06)' }} />
                      <Bar dataKey="count" fill="#fb7185" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {statusSummary.map((item) => (
                    <div key={item.label} className="rounded-2xl border bg-muted/30 px-3 py-2.5">
                      <div className="flex items-center gap-2">
                        <span className={`h-2 w-2 rounded-full ${item.color}`} />
                        <p className="text-xs font-medium text-muted-foreground">{item.label}</p>
                      </div>
                      <p className="mt-1 text-lg font-bold tracking-tight text-foreground">{item.value}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="rounded-3xl border-border/70 bg-white/85 shadow-[0_8px_30px_rgba(15,23,42,0.05)]">
            <CardHeader className="flex flex-row items-center justify-between gap-4">
              <div>
                <CardTitle className="text-lg tracking-tight">Quick management</CardTitle>
                <CardDescription>Jump to the areas you manage most</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {adminActions.map((action) => {
                  const Icon = action.icon;
                  return (
                    <Link
                      key={action.href}
                      href={action.href}
                      className="group flex items-start gap-3 rounded-2xl border bg-background/70 p-4 transition hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-md"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-1 text-sm font-semibold text-foreground">
                          {action.label}
                          <ArrowRight className="h-3.5 w-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                        </span>
                        <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">{action.description}</span>
                      </span>
                    </Link>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </>
      ) : loadError ? (
        <Card className="rounded-3xl">
          <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
            <p className="text-sm text-destructive">{loadError}</p>
            <Button variant="outline" onClick={refreshDashboard} className="rounded-full">
              Try again
            </Button>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
