'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Droplet, Edit3, ImagePlus, Loader2, Mail, MapPin, Save, ShieldCheck, UserRound } from 'lucide-react';
import { toast } from 'sonner';
import { apiRequest, getApiErrorMessage } from '@/lib/api';
import { useAvatarUpload } from '@/lib/imgbb';
import { useAuth } from '@/providers/AuthProvider';
import { BLOOD_GROUPS, type AuthUser } from '@/types/auth';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface GeoDistrict {
  id: string;
  name: string;
}

interface GeoUpazila {
  id: string;
  districtId: string;
  name: string;
}

function normalizeGeoName(value: string | undefined): string {
  return (value ?? '').trim().toLowerCase();
}

function initialGeoIds(user: AuthUser, districts: GeoDistrict[], upazilas: GeoUpazila[]) {
  const districtName = normalizeGeoName(user.district);
  const upazilaName = normalizeGeoName(user.upazila);
  const district = districts.find((item) => normalizeGeoName(item.name) === districtName);
  const upazila = upazilas.find(
    (item) => item.districtId === district?.id && normalizeGeoName(item.name) === upazilaName
  );
  return { districtId: district?.id || '', upazilaId: upazila?.id || '' };
}

export default function ProfilePage() {
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return <ProfileForm key={user.id} user={user} />;
}

function ProfileForm({ user }: { user: AuthUser }) {
  const { updateUser } = useAuth();
  const { isUploading, error: uploadError, preview, upload, setPreview } = useAvatarUpload();

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user.name || '');
  const [bloodGroup, setBloodGroup] = useState(user.bloodGroup || '');
  const [districtId, setDistrictId] = useState('');
  const [upazilaId, setUpazilaId] = useState('');
  const [avatar, setAvatar] = useState(user.avatar || user.image || '');
  const [districts, setDistricts] = useState<GeoDistrict[]>([]);
  const [upazilas, setUpazilas] = useState<GeoUpazila[]>([]);
  const [geoLoading, setGeoLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadGeo() {
      try {
        const [districtResult, upazilaResult] = await Promise.all([
          apiRequest<GeoDistrict[]>('/geo/districts', { skipAuth: true }),
          apiRequest<GeoUpazila[]>('/geo/upazilas', { skipAuth: true }),
        ]);
        if (!active) return;
        setDistricts(districtResult);
        setUpazilas(upazilaResult);
        const ids = initialGeoIds(user, districtResult, upazilaResult);
        setDistrictId(ids.districtId);
        setUpazilaId(ids.upazilaId);
      } catch (error) {
        if (active) setFormError(getApiErrorMessage(error, 'Unable to load location data'));
      } finally {
        if (active) setGeoLoading(false);
      }
    }
    loadGeo();
    return () => {
      active = false;
    };
  }, [user]);

  const districtUpazilas = useMemo(
    () => upazilas.filter((item) => item.districtId === districtId),
    [districtId, upazilas]
  );

  const selectedDistrict = districts.find((item) => item.id === districtId)?.name || user.district || '';
  const selectedUpazila = districtUpazilas.find((item) => item.id === upazilaId)?.name || user.upazila || '';
  const displayAvatar = preview || avatar || user.avatar || user.image || '';
  const blocked = user.status === 'blocked';
  const initials =
    (user.name || 'U')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0] ?? '')
      .join('')
      .toUpperCase() || 'U';

  const syncForm = () => {
    const ids = initialGeoIds(user, districts, upazilas);
    setName(user.name || '');
    setBloodGroup(user.bloodGroup || '');
    setDistrictId(ids.districtId);
    setUpazilaId(ids.upazilaId);
    setAvatar(user.avatar || user.image || '');
    setPreview('');
    setFormError('');
  };

  const startEditing = () => {
    syncForm();
    setIsEditing(true);
  };

  const cancelEditing = () => {
    syncForm();
    setIsEditing(false);
  };

  const handleAvatarChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const url = await upload(file);
      setAvatar(url);
    } catch (error) {
      setFormError(getApiErrorMessage(error, 'Avatar upload failed'));
    }
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError('');
    if (!name.trim()) {
      setFormError('Name is required');
      return;
    }
    setSaving(true);
    try {
      const updatedUser = await apiRequest<AuthUser>('/profile/me', {
        method: 'PATCH',
        body: JSON.stringify({
          name: name.trim(),
          image: avatar,
          bloodGroup: bloodGroup || undefined,
          district: selectedDistrict || undefined,
          upazila: selectedUpazila || undefined,
        }),
      });

      updateUser(updatedUser);
      setName(updatedUser.name || name.trim());
      setBloodGroup(updatedUser.bloodGroup || bloodGroup);
      setAvatar(updatedUser.avatar || updatedUser.image || avatar);
      const ids = initialGeoIds(updatedUser, districts, upazilas);
      setDistrictId(ids.districtId || districtId);
      setUpazilaId(ids.upazilaId || upazilaId);
      setPreview('');
      setIsEditing(false);
      toast.success('Profile updated successfully');
    } catch (error) {
      const message = getApiErrorMessage(error, 'Failed to update profile');
      setFormError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="w-full space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Account</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">My Profile</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          View and manage your personal information and donor details.
        </p>
      </div>

      {blocked && (
        <Alert variant="destructive" className="rounded-2xl">
          <AlertDescription>
            Your account is blocked. Profile editing is disabled until an administrator restores access.
          </AlertDescription>
        </Alert>
      )}

      {!blocked && (formError || uploadError) && (
        <Alert variant="destructive" className="rounded-2xl">
          <AlertDescription>{formError || uploadError}</AlertDescription>
        </Alert>
      )}

      <Card className="overflow-hidden rounded-3xl border-border/70 bg-white/85 shadow-[0_10px_35px_rgba(15,23,42,0.05)] backdrop-blur">
        <CardContent className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
            <Avatar className="h-24 w-24 border-4 border-white shadow-md ring-1 ring-primary/10">
              {displayAvatar ? <AvatarImage src={displayAvatar} alt={user.name} /> : null}
              <AvatarFallback className="bg-primary/10 text-2xl font-bold text-primary">{initials}</AvatarFallback>
            </Avatar>
            <div className="space-y-2">
              <div>
                <h2 className="text-xl font-semibold tracking-tight">{user.name}</h2>
                <p className="mt-1 flex items-center justify-center gap-1.5 text-sm text-muted-foreground sm:justify-start">
                  <Mail className="h-4 w-4" />
                  {user.email}
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
                <Badge variant="secondary" className="rounded-full capitalize">{user.role}</Badge>
                <Badge
                  variant="outline"
                  className={
                    user.status === 'active'
                      ? 'rounded-full border-emerald-300 bg-emerald-50 text-emerald-700'
                      : 'rounded-full border-destructive/30 bg-destructive/10 text-destructive'
                  }
                >
                  <ShieldCheck className="mr-1 h-3 w-3" />
                  <span className="capitalize">{user.status}</span>
                </Badge>
                {user.bloodGroup && (
                  <Badge className="rounded-full bg-primary/10 text-primary hover:bg-primary/10">
                    <Droplet className="mr-1 h-3 w-3" />
                    {user.bloodGroup}
                  </Badge>
                )}
              </div>
            </div>
          </div>

          {isEditing && (
            <label className="inline-flex cursor-pointer items-center justify-center gap-2 self-center rounded-full border border-dashed border-primary/35 bg-primary/5 px-4 py-2.5 text-sm font-medium text-primary transition hover:bg-primary/10 sm:self-auto">
              {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
              <span>{isUploading ? 'Uploading...' : 'Change photo'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                disabled={isUploading}
                onChange={handleAvatarChange}
              />
            </label>
          )}
        </CardContent>
      </Card>

      <form onSubmit={handleSave}>
        <Card className="rounded-3xl border-border/70 bg-white/85 shadow-[0_10px_35px_rgba(15,23,42,0.05)] backdrop-blur">
          <CardHeader className="flex flex-col gap-4 border-b sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1">
              <CardTitle className="text-lg tracking-tight">Profile information</CardTitle>
              <CardDescription>
                {isEditing ? 'Edit your details and save changes.' : 'Your profile details are shown below.'}
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              {!isEditing ? (
                <Button type="button" onClick={startEditing} className="gap-2 rounded-full" disabled={geoLoading || blocked}>
                  <Edit3 className="h-4 w-4" />
                  Edit
                </Button>
              ) : (
                <>
                  <Button type="button" variant="outline" onClick={cancelEditing} disabled={saving} className="rounded-full">
                    Cancel
                  </Button>
                  <Button type="submit" disabled={saving || isUploading || geoLoading} className="gap-2 rounded-full">
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    {saving ? 'Saving...' : 'Save'}
                  </Button>
                </>
              )}
            </div>
          </CardHeader>

          <CardContent className="space-y-6 p-6">
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="profile-name">Full name</Label>
                <div className="relative">
                  <UserRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="profile-name"
                    value={isEditing ? name : user.name || ''}
                    onChange={(event) => setName(event.target.value)}
                    disabled={!isEditing}
                    readOnly={!isEditing}
                    className="h-11 rounded-xl pl-9"
                    placeholder="Your full name"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="profile-email">Email address</Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="profile-email"
                    value={user.email}
                    disabled
                    readOnly
                    className="h-11 rounded-xl bg-muted/50 pl-9"
                  />
                </div>
                <p className="text-xs text-muted-foreground">Email cannot be changed.</p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <div className="space-y-2">
                <Label>Blood group</Label>
                <Select value={bloodGroup} onValueChange={(value) => setBloodGroup(value || '')} disabled={!isEditing}>
                  <SelectTrigger className="h-11 rounded-xl">
                    <SelectValue placeholder="Select blood group">
                      {bloodGroup || 'Not provided'}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {BLOOD_GROUPS.map((group) => (
                      <SelectItem key={group} value={group}>
                        {group}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>District</Label>
                <Select
                  value={districtId}
                  onValueChange={(value) => {
                    setDistrictId(value || '');
                    setUpazilaId('');
                  }}
                  disabled={!isEditing || geoLoading}
                >
                  <SelectTrigger className="h-11 rounded-xl">
                    <SelectValue placeholder={geoLoading ? 'Loading locations...' : 'Select district'}>
                      {selectedDistrict || user.district || 'Not provided'}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {districts.map((district) => (
                      <SelectItem key={district.id} value={district.id}>
                        {district.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Upazila</Label>
                <Select
                  value={upazilaId}
                  onValueChange={(value) => setUpazilaId(value || '')}
                  disabled={!isEditing || geoLoading || !districtId}
                >
                  <SelectTrigger className="h-11 rounded-xl">
                    <SelectValue placeholder={!districtId ? 'Select district first' : 'Select upazila'}>
                      {selectedUpazila || user.upazila || 'Not provided'}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {districtUpazilas.map((upazila) => (
                      <SelectItem key={upazila.id} value={upazila.id}>
                        {upazila.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-4 rounded-2xl border bg-muted/20 p-4 sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Droplet className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Blood group</p>
                  <p className="mt-1 text-sm font-semibold text-foreground">{bloodGroup || user.bloodGroup || 'Not provided'}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <MapPin className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Address</p>
                  <p className="mt-1 text-sm font-semibold text-foreground">
                    {[selectedUpazila || user.upazila, selectedDistrict || user.district].filter(Boolean).join(', ') || 'Not provided'}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
