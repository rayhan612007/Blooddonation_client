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
              className={buttonVariants({ className: 'shrink-0 gap-2' })}
            >
              <PlusCircle className="h-4 w-4" />
              New request
            </Link>
          )}
        </div>

        <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,3fr)_minmax(240px,1fr)]">
          <Card className="min-w-0 shadow-xs">
            <CardHeader className="flex flex-row items-center justify-between gap-4">
              <div>
                <CardDescription className="text-xs font-semibold uppercase tracking-[0.16em]">
                  Your activity
                </CardDescription>
                <CardTitle className="mt-1 text-xl">Your recent requests</CardTitle>
              </div>
              <Link
                href="/dashboard/my-donation-requests"
                className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground"
              >
                View all <ArrowRight className="h-4 w-4" />
              </Link>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex min-h-48 items-center justify-center">
                  <Loader2 className="h-7 w-7 animate-spin text-primary" />
                </div>
              ) : loadError ? (
                <div className="flex min-h-48 flex-col items-center justify-center gap-3 text-center">
                  <p className="text-sm text-destructive">{loadError}</p>
                  <Button variant="outline" onClick={refreshDashboard}>
                    Try again
                  </Button>
                </div>
              ) : donorData?.recentRequests.length ? (
                <DonationRequestsTable
                  requests={donorData.recentRequests}
                  mode="donor"
                  compact
                  onUpdated={refreshDashboard}
                />
              ) : (
                <div className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-lg border border-dashed px-5 text-center">
                  <p className="font-medium">No activity yet</p>
                  <p className="max-w-sm text-sm text-muted-foreground">
                    Your recent donation requests will appear here when you create one.
                  </p>
                  {user.status === 'active' && (
                    <Link
                      href="/dashboard/create-donation-request"
                      className={buttonVariants({ variant: 'outline', className: 'mt-1 gap-2' })}
                    >
                      <PlusCircle className="h-4 w-4" />
                      Create your first request
                    </Link>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="shadow-xs">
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

  return (
    <div className="w-full space-y-8">
      <Card className="border-primary/15 bg-gradient-to-r from-primary to-rose-700 text-primary-foreground shadow-md">
        <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest opacity-85">
              {user.role} Dashboard
            </p>
            <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
              Welcome back, {user.name}!
            </h1>
            <p className="mt-2 max-w-2xl text-sm opacity-90">
              Monitor total donors, community funding, and coordinate blood donation requests across Bangladesh.
            </p>
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="flex min-h-[240px] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : adminStats ? (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <Card className="shadow-xs">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardDescription className="font-medium">Total Users (Donors)</CardDescription>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Users className="h-5 w-5" />
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-extrabold text-foreground">
                  {adminStats.totalUsers.toLocaleString()}
                </p>
              </CardContent>
            </Card>

            <Card className="shadow-xs">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardDescription className="font-medium">Total Funding</CardDescription>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <DollarSign className="h-5 w-5" />
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-extrabold text-foreground">
                  ${adminStats.totalFunding.toLocaleString()}
                </p>
              </CardContent>
            </Card>

            <Card className="shadow-xs sm:col-span-2 lg:col-span-1">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardDescription className="font-medium">
                  Total Blood Donation Requests
                </CardDescription>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-100 text-primary">
                  <Droplets className="h-5 w-5" />
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-extrabold text-foreground">
                  {adminStats.totalDonationRequests.toLocaleString()}
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2 shadow-xs">
              <CardHeader>
                <CardTitle className="text-lg">Donation Request Trends</CardTitle>
                <CardDescription>
                  Daily, weekly, and monthly blood donation requests
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="daily">
                  <TabsList className="mb-4">
                    <TabsTrigger value="daily">Daily</TabsTrigger>
                    <TabsTrigger value="weekly">Weekly</TabsTrigger>
                    <TabsTrigger value="monthly">Monthly</TabsTrigger>
                  </TabsList>

                  {(['daily', 'weekly', 'monthly'] as const).map((period) => (
                    <TabsContent key={period} value={period} className="h-[260px]">
                      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                        <BarChart data={adminStats.charts[period]}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                          <XAxis dataKey="label" fontSize={12} />
                          <YAxis allowDecimals={false} fontSize={12} />
                          <Tooltip />
                          <Bar
                            dataKey="requests"
                            fill="#be123c"
                            radius={[6, 6, 0, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </TabsContent>
                  ))}
                </Tabs>
              </CardContent>
            </Card>

            <Card className="shadow-xs">
              <CardHeader>
                <CardTitle className="text-lg">Request Status Overview</CardTitle>
                <CardDescription>Current pipeline distribution</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                  <BarChart
                    data={[
                      { status: 'Pending', count: adminStats.statusBreakdown.pending || 0 },
                      { status: 'In Progress', count: adminStats.statusBreakdown.inprogress || 0 },
                      { status: 'Done', count: adminStats.statusBreakdown.done || 0 },
                      { status: 'Canceled', count: adminStats.statusBreakdown.canceled || 0 },
                    ]}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="status" fontSize={11} />
                    <YAxis allowDecimals={false} fontSize={12} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#e11d48" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </>
      ) : loadError ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
            <p className="text-sm text-destructive">{loadError}</p>
            <Button variant="outline" onClick={refreshDashboard}>
              Try again
            </Button>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
