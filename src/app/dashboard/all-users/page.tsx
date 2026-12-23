'use client';

import React, { useEffect, useState } from 'react';
import {
  Loader2,
  MoreVertical,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { toast } from 'sonner';
import { apiRequest } from '@/lib/api';
import { AuthUser, UserRole, UserStatus } from '@/types';
import { PrivateRoute } from '@/components/auth/PrivateRoute';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface UsersResponse {
  users: AuthUser[];
  total: number;
  page: number;
  totalPages: number;
}

function AllUsersContent() {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [appliedSearch, setAppliedSearch] = useState<string>('');
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [data, setData] = useState<UsersResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: '10',
        });
        if (statusFilter !== 'all') {
          params.set('status', statusFilter);
        }
        if (roleFilter !== 'all') {
          params.set('role', roleFilter);
        }
        if (appliedSearch.trim()) {
          params.set('search', appliedSearch.trim());
        }

        const res = await apiRequest<UsersResponse>(`/users?${params.toString()}`);
        if (active) setData(res);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Failed to load users');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [page, statusFilter, roleFilter, appliedSearch, reloadKey]);

  const handleStatusUpdate = async (userId: string, status: UserStatus) => {
    setBusyId(userId);
    try {
      await apiRequest(`/users/${userId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      toast.success(`User status updated to ${status}`);
      setLoading(true);
      setReloadKey((k) => k + 1);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Status update failed');
    } finally {
      setBusyId(null);
    }
  };

  const handleRoleUpdate = async (userId: string, role: UserRole) => {
    setBusyId(userId);
    try {
      await apiRequest(`/users/${userId}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role }),
      });
      toast.success(`User role updated to ${role}`);
      setLoading(true);
      setReloadKey((k) => k + 1);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Role update failed');
    } finally {
      setBusyId(null);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setAppliedSearch(searchTerm);
    setPage(1);
  };

  const renderUserActions = (u: AuthUser) =>
    busyId === u.id ? (
      <Loader2 className="ml-auto h-4 w-4 animate-spin text-primary" />
    ) : (
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon" aria-label="User actions" />}
        >
          <MoreVertical className="h-4 w-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuLabel>Manage User</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {u.status === 'active' ? (
            <DropdownMenuItem
              onClick={() => handleStatusUpdate(u.id, 'blocked')}
              className="text-destructive focus:text-destructive cursor-pointer gap-2"
            >
              <ShieldAlert className="h-4 w-4" />
              Block
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem
              onClick={() => handleStatusUpdate(u.id, 'active')}
              className="text-emerald-700 focus:text-emerald-700 cursor-pointer gap-2"
            >
              <ShieldCheck className="h-4 w-4" />
              Unblock
            </DropdownMenuItem>
          )}

          {u.role !== 'volunteer' && (
            <DropdownMenuItem
              onClick={() => handleRoleUpdate(u.id, 'volunteer')}
              className="cursor-pointer gap-2"
            >
              <UserCheck className="h-4 w-4" />
              Make Volunteer
            </DropdownMenuItem>
          )}

          {u.role !== 'admin' && (
            <DropdownMenuItem
              onClick={() => handleRoleUpdate(u.id, 'admin')}
              className="cursor-pointer gap-2"
            >
              <Shield className="h-4 w-4" />
              Make Admin
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    );

  return (
    <div className="w-full space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          Administration
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">All Users</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Manage user roles and account statuses across the platform.
        </p>
      </div>

      <Card className="surface-card shadow-xs">
        <CardHeader className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <CardTitle className="text-lg">Registered Accounts</CardTitle>
            <CardDescription>Total users: {data?.total ?? 0}</CardDescription>
          </div>

          <div className="grid grid-cols-[1fr_auto] gap-2 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-center lg:gap-3">
            <form onSubmit={handleSearchSubmit} className="col-span-2 flex items-center gap-2 sm:col-span-2 lg:col-span-1">
              <Input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search name or email..."
                className="h-9 w-full sm:w-56"
              />
              <Button type="submit" variant="outline" size="icon" aria-label="Search users">
                <Search className="h-4 w-4" />
              </Button>
            </form>

            <div className="w-full lg:w-36">
              <Select
                value={roleFilter}
                onValueChange={(val) => {
                  setLoading(true);
                  setRoleFilter(val || 'all');
                  setPage(1);
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Filter by role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Roles</SelectItem>
                  <SelectItem value="donor">Donor</SelectItem>
                  <SelectItem value="volunteer">Volunteer</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="w-full lg:w-36">
              <Select
                value={statusFilter}
                onValueChange={(val) => {
                  setLoading(true);
                  setStatusFilter(val || 'all');
                  setPage(1);
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="blocked">Blocked</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {loading ? (
            <div className="flex min-h-[200px] items-center justify-center">
              <Loader2 className="h-7 w-7 animate-spin text-primary" />
            </div>
          ) : !data || data.users.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              No users match the selected filter.
            </p>
          ) : (
            <>
              <div className="space-y-3 md:hidden">
                {data.users.map((u) => {
                  const avatarUrl = u.avatar || u.image;
                  return (
                    <div key={u.id} className="flex items-center gap-3 rounded-2xl border bg-card/80 p-4 shadow-xs">
                      <Avatar className="h-11 w-11 shrink-0 border border-primary/10">
                        {avatarUrl ? <AvatarImage src={avatarUrl} alt={u.name} /> : null}
                        <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                          {u.name.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold">{u.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{u.email}</p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          <Badge variant="secondary" className="rounded-full capitalize">
                            {u.role}
                          </Badge>
                          <Badge
                            variant="outline"
                            className={`rounded-full capitalize ${
                              u.status === 'active'
                                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                                : 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                            }`}
                          >
                            {u.status}
                          </Badge>
                        </div>
                      </div>
                      {renderUserActions(u)}
                    </div>
                  );
                })}
              </div>

              <div className="hidden overflow-x-auto md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Avatar</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.users.map((u) => {
                      const avatarUrl = u.avatar || u.image;
                      return (
                        <TableRow key={u.id}>
                          <TableCell>
                            <Avatar className="h-9 w-9">
                              {avatarUrl ? <AvatarImage src={avatarUrl} alt={u.name} /> : null}
                              <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                                {u.name.slice(0, 2).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                          </TableCell>
                          <TableCell className="font-semibold">{u.name}</TableCell>
                          <TableCell className="text-muted-foreground">{u.email}</TableCell>
                          <TableCell>
                            <Badge variant="secondary" className="capitalize">
                              {u.role}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant="outline"
                              className={`capitalize ${
                                u.status === 'active'
                                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                                  : 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                              }`}
                            >
                              {u.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">{renderUserActions(u)}</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              {data.totalPages > 1 && (
                <div className="mt-6 flex items-center justify-center gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => {
                      setLoading(true);
                      setPage((p) => p - 1);
                    }}
                  >
                    Previous
                  </Button>
                  <span className="text-xs font-medium text-muted-foreground">
                    Page {page} of {data.totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= data.totalPages}
                    onClick={() => {
                      setLoading(true);
                      setPage((p) => p + 1);
                    }}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function AllUsersPage() {
  return (
    <PrivateRoute allowedRoles={['admin']}>
      <AllUsersContent />
    </PrivateRoute>
  );
}

