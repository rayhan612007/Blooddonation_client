'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, CheckCircle2, Edit, Eye, Loader2, Trash2, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/providers/AuthProvider';
import { apiRequest } from '@/lib/api';
import { DonationRequest, DonationStatus } from '@/types';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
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

interface DonationRequestsTableProps {
  requests: DonationRequest[];
  mode: 'donor' | 'admin' | 'volunteer';
  onUpdated: () => void;
  compact?: boolean;
}

const STATUS_BADGE_MAP: Record<DonationStatus, string> = {
  pending: 'bg-amber-500/10 text-amber-700 border-amber-500/25 dark:text-amber-300',
  inprogress: 'bg-sky-500/10 text-sky-700 border-sky-500/25 dark:text-sky-300',
  done: 'bg-emerald-500/10 text-emerald-700 border-emerald-500/25 dark:text-emerald-300',
  canceled: 'bg-rose-500/10 text-rose-700 border-rose-500/25 dark:text-rose-300',
};

const STATUS_LABEL_MAP: Record<DonationStatus, string> = {
  pending: 'Pending',
  inprogress: 'In progress',
  done: 'Done',
  canceled: 'Canceled',
};

export function DonationRequestsTable({
  requests,
  mode,
  onUpdated,
  compact = false,
}: DonationRequestsTableProps) {
  const { user } = useAuth();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DonationRequest | null>(null);

  const isBlocked = user?.status === 'blocked';
  const isVolunteer = user?.role === 'volunteer';
  const canManage = Boolean(user && !isBlocked && !isVolunteer && mode !== 'volunteer');

  const handleStatusChange = async (id: string, nextStatus: DonationStatus) => {
    if (isBlocked) return;
    setBusyId(id);
    try {
      await apiRequest(`/donation-requests/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      toast.success(`Status updated to ${nextStatus}`);
      onUpdated();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Status update failed');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!canManage || !deleteTarget) return;
    setBusyId(deleteTarget.id);
    try {
      await apiRequest(`/donation-requests/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      toast.success('Donation request deleted');
      setDeleteTarget(null);
      onUpdated();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Delete failed');
    } finally {
      setBusyId(null);
    }
  };

  if (requests.length === 0) {
    return (
      <div className="py-10 text-center text-sm text-muted-foreground">
        No donation requests found.
      </div>
    );
  }

  const renderActions = (req: DonationRequest) => (
    <div className="flex items-center justify-end gap-1.5 flex-wrap">
      {busyId === req.id ? (
        <Loader2 className="h-4 w-4 animate-spin text-primary" />
      ) : mode === 'volunteer' && isBlocked ? (
        <span className="text-xs text-muted-foreground">Access restricted</span>
      ) : mode === 'volunteer' ? (
        <Select
          value={req.status}
          disabled={req.status === 'done' || req.status === 'canceled'}
          onValueChange={(val) => {
            if (val && val !== req.status) {
              handleStatusChange(req.id, val as DonationStatus);
            }
          }}
        >
          <SelectTrigger className="h-8 w-[130px] text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="pending">pending</SelectItem>
            <SelectItem value="inprogress">inprogress</SelectItem>
            <SelectItem value="done">done</SelectItem>
            <SelectItem value="canceled">canceled</SelectItem>
          </SelectContent>
        </Select>
      ) : compact ? (
        <>
          <Link
            href={`/donation-requests/${req.id}`}
            className={buttonVariants({
              size: 'xs',
              variant: 'ghost',
              className: 'font-normal text-muted-foreground',
            })}
          >
            View
          </Link>
          {canManage && (
            <>
              <Link
                href={`/dashboard/edit-donation-request/${req.id}`}
                className={buttonVariants({
                  size: 'xs',
                  variant: 'ghost',
                  className: 'font-normal text-muted-foreground',
                })}
              >
                Edit
              </Link>
              <Button
                size="xs"
                variant="ghost"
                className="font-normal text-destructive hover:bg-destructive/10 hover:text-destructive"
                onClick={() => setDeleteTarget(req)}
              >
                Delete
              </Button>
              {req.status === 'inprogress' && (
                <>
                  <Button
                    size="xs"
                    variant="ghost"
                    className="font-normal text-emerald-700 hover:bg-emerald-500/10 hover:text-emerald-800 dark:text-emerald-300 dark:hover:text-emerald-200"
                    onClick={() => handleStatusChange(req.id, 'done')}
                  >
                    Done
                  </Button>
                  <Button
                    size="xs"
                    variant="ghost"
                    className="font-normal text-muted-foreground"
                    onClick={() => handleStatusChange(req.id, 'canceled')}
                  >
                    Cancel
                  </Button>
                </>
              )}
            </>
          )}
        </>
      ) : (
        <>
          {canManage && (
            <>
              {req.status === 'inprogress' && (
                <>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 gap-1 border-emerald-300/70 text-emerald-700 hover:bg-emerald-500/10 dark:border-emerald-700/60 dark:text-emerald-300"
                    onClick={() => handleStatusChange(req.id, 'done')}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Done
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 gap-1 border-rose-300/70 text-rose-700 hover:bg-rose-500/10 dark:border-rose-700/60 dark:text-rose-300"
                    onClick={() => handleStatusChange(req.id, 'canceled')}
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Cancel
                  </Button>
                </>
              )}

              <Link
                href={`/dashboard/edit-donation-request/${req.id}`}
                title="Edit request"
                className={buttonVariants({
                  size: 'sm',
                  variant: 'outline',
                  className: 'h-8',
                })}
              >
                <Edit className="h-3.5 w-3.5" />
              </Link>
              <Button
                size="sm"
                variant="outline"
                className="h-8 text-destructive hover:bg-destructive/10"
                onClick={() => setDeleteTarget(req)}
                title="Delete request"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </>
          )}
          <Link
            href={`/donation-requests/${req.id}`}
            title="View details"
            className={buttonVariants({ size: 'sm', variant: 'secondary', className: 'h-8' })}
          >
            <Eye className="h-3.5 w-3.5" />
          </Link>
        </>
      )}
    </div>
  );

  return (
    <>
      {isBlocked && (
        <div className="mb-4 flex items-center gap-3 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <span>Your account is blocked. Request management actions are disabled.</span>
        </div>
      )}

      <div className="space-y-3 md:hidden">
        {requests.map((req) => (
          <div key={req.id} className="rounded-2xl border bg-card/80 p-4 shadow-xs">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate font-semibold">{req.recipientName}</p>
                <p className="mt-1 truncate text-xs text-muted-foreground">
                  {req.recipientDistrict}, {req.recipientUpazila}
                </p>
              </div>
              <Badge className="shrink-0 bg-primary text-primary-foreground">
                {req.bloodGroup}
              </Badge>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl bg-muted/40 px-3 py-2">
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Date</p>
                <p className="mt-0.5 font-medium">{req.donationDate}</p>
              </div>
              <div className="rounded-xl bg-muted/40 px-3 py-2">
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Time</p>
                <p className="mt-0.5 font-medium">{req.donationTime}</p>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <Badge
                variant="outline"
                className={`capitalize ${STATUS_BADGE_MAP[req.status]}`}
              >
                {STATUS_LABEL_MAP[req.status]}
              </Badge>
              {req.status === 'inprogress' && req.donorInfo && (
                <p className="truncate text-xs text-muted-foreground">
                  Donor: <span className="font-medium text-foreground">{req.donorInfo.name}</span>
                </p>
              )}
            </div>

            <div className="mt-3 flex justify-end border-t pt-3">{renderActions(req)}</div>
          </div>
        ))}
      </div>

      <div className="hidden overflow-x-auto md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Recipient</TableHead>
              <TableHead>Location</TableHead>
              {compact ? (
                <>
                  <TableHead>Blood</TableHead>
                  <TableHead>Date &amp; time</TableHead>
                  <TableHead>Status</TableHead>
                </>
              ) : (
                <>
                  <TableHead>Donation Date</TableHead>
                  <TableHead>Time</TableHead>
                  <TableHead>Blood</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Donor Info</TableHead>
                </>
              )}
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {requests.map((req) => (
              <TableRow key={req.id}>
                <TableCell>
                  <p className="font-semibold">{req.recipientName}</p>
                  {compact && req.hospitalName && (
                    <p className="mt-1 max-w-48 truncate text-xs text-muted-foreground">
                      {req.hospitalName}
                    </p>
                  )}
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {req.recipientDistrict}, {req.recipientUpazila}
                </TableCell>
                {compact ? (
                  <>
                    <TableCell>
                      <Badge className="bg-primary text-primary-foreground">
                        {req.bloodGroup}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">
                      <p>{req.donationDate}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{req.donationTime}</p>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={`capitalize ${STATUS_BADGE_MAP[req.status]}`}
                      >
                        {STATUS_LABEL_MAP[req.status]}
                      </Badge>
                      {req.status === 'inprogress' && req.donorInfo && (
                        <div className="mt-1 text-xs">
                          <p className="font-medium text-foreground">{req.donorInfo.name}</p>
                          <p className="text-muted-foreground">{req.donorInfo.email}</p>
                        </div>
                      )}
                    </TableCell>
                  </>
                ) : (
                  <>
                    <TableCell className="text-sm">{req.donationDate}</TableCell>
                    <TableCell className="text-sm">{req.donationTime}</TableCell>
                    <TableCell>
                      <Badge className="bg-primary text-primary-foreground">
                        {req.bloodGroup}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={`capitalize ${STATUS_BADGE_MAP[req.status]}`}
                      >
                        {STATUS_LABEL_MAP[req.status]}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs">
                      {req.status === 'inprogress' && req.donorInfo ? (
                        <div>
                          <p className="font-medium text-foreground">{req.donorInfo.name}</p>
                          <p className="text-muted-foreground">{req.donorInfo.email}</p>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">â€”</span>
                      )}
                    </TableCell>
                  </>
                )}
                <TableCell>{renderActions(req)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Donation Request?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete the blood request for{' '}
              <strong>{deleteTarget?.recipientName}</strong>? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

