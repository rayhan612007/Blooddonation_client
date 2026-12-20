'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Droplet,
  Edit3,
  ImagePlus,
  Loader2,
  Mail,
  MapPin,
  Save,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { toast } from 'sonner';
import { apiRequest, getApiErrorMessage } from '@/lib/api';
import { useAvatarUpload } from '@/lib/imgbb';
import { useAuth } from '@/providers/AuthProvider';
import { BLOOD_GROUPS, type AuthUser } from '@/types/auth';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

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
    (item) =>
      item.districtId === district?.id &&
      normalizeGeoName(item.name) === upazilaName
  );
  return { districtId: district?.id || '', upazilaId: upazila?.id || '' };
}

function ProfileInfoItem({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
}) {
  return (
    <div className="flex gap-3 rounded-xl border bg-background p-4">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <p className="mt-1 break-words text-sm font-medium text-foreground">{value}</p>
      </div>
    </div>
  );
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

  return <ProfileForm user={user} />;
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
        if (active) {
          setDistricts(districtResult);
          setUpazilas(upazilaResult);
        }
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
  }, []);

  const districtUpazilas = useMemo(
    () => upazilas.filter((item) => item.districtId === districtId),
    [districtId, upazilas]
  );
  const storedIds = useMemo(
    () => initialGeoIds(user, districts, upazilas),
    [user, districts, upazilas]
  );
  const displayDistrictId = isEditing ? districtId : storedIds.districtId;
  const displayUpazilaId = isEditing ? upazilaId : storedIds.upazilaId;
  const displayedUpazilas = useMemo(
    () => upazilas.filter((item) => item.districtId === displayDistrictId),
    [displayDistrictId, upazilas]
  );

  const displayDistrictName =
    districts.find((item) => item.id === displayDistrictId)?.name || '';
  const displayUpazilaName =
    displayedUpazilas.find((item) => item.id === displayUpazilaId)?.name || '';
  const selectedDistrict = districts.find((item) => item.id === districtId)?.name || '';
  const selectedUpazila = districtUpazilas.find((item) => item.id === upazilaId)?.name || '';
  const displayBloodGroup = isEditing ? bloodGroup : user.bloodGroup || '';
  const displayAvatar = isEditing ? preview || avatar : user.avatar || user.image || '';
  const blocked = user.status === 'blocked';
  const initials =
    user.name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0] ?? '')
      .join('')
      .toUpperCase() || 'U';
  const location = [user.upazila, user.district].filter(Boolean).join(', ') || 'Not provided';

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
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Account
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            My profile
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Keep your donor details current so the community can reach you.
          </p>
        </div>
        {!isEditing && !blocked && (
          <Button onClick={startEditing} className="shrink-0 gap-2" disabled={geoLoading}>
            <Edit3 className="h-4 w-4" />
            Edit profile
          </Button>
        )}
      </header>

      {blocked && (
        <Alert variant="destructive">
          <AlertDescription>
            Your account is blocked. Profile editing is disabled until an administrator restores access.
          </AlertDescription>
        </Alert>
      )}

      {!blocked && (formError || uploadError) && (
        <Alert variant="destructive">
          <AlertDescription>{formError || uploadError}</AlertDescription>
        </Alert>
      )}

      <Card className="overflow-hidden shadow-xs">
        <CardContent className="flex flex-col gap-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:py-6">
          <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
            <Avatar className="h-24 w-24 border-4 border-background shadow-md">
              {displayAvatar ? <AvatarImage src={displayAvatar} alt={user.name} /> : null}
              <AvatarFallback className="bg-primary/10 text-primary text-2xl font-bold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="space-y-2 sm:pb-1">
              <h2 className="text-xl font-semibold">{user.name}</h2>
              <p className="flex items-center justify-center gap-1.5 text-sm text-muted-foreground sm:justify-start">
                <Mail className="h-4 w-4" />
                {user.email}
              </p>
              <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
                <Badge variant="secondary" className="capitalize">
                  {user.role}
                </Badge>
                <Badge
                  variant="outline"
                  className={
                    user.status === 'active'
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                      : 'border-destructive/30 bg-destructive/10 text-destructive'
                  }
                >
                  <ShieldCheck className="h-3 w-3" />
                  <span className="capitalize">{user.status}</span>
                </Badge>
              </div>
            </div>
          </div>

          {isEditing && (
            <label className="inline-flex cursor-pointer items-center justify-center gap-2 self-center rounded-lg border border-dashed border-primary/40 bg-secondary/40 px-4 py-2 text-sm font-medium text-primary transition-colors hover:bg-secondary sm:self-auto">
              {isUploading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ImagePlus className="h-4 w-4" />
              )}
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
        <Card className="shadow-xs">
          <CardHeader className="border-b">
            <CardTitle className="text-lg">Personal information</CardTitle>
            <CardDescription>
              {isEditing
                ? 'Update your contact and donor details.'
                : 'Your contact and donor details associated with this account.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-5">
            {isEditing ? (
              <div className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="profile-name">Full name</Label>
                    <Input
                      id="profile-name"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      autoComplete="name"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="profile-email">Email address</Label>
                    <Input
                      id="profile-email"
                      value={user.email}
                      disabled
                      readOnly
                      className="bg-muted"
                    />
                    <p className="text-xs text-muted-foreground">
                      Email addresses can&apos;t be changed here.
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-2">
                    <Label>Blood group</Label>
                    <Select
                      value={displayBloodGroup}
                      onValueChange={(value) => setBloodGroup(value || '')}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select group" />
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
                      value={displayDistrictId}
                      onValueChange={(value) => {
                        setDistrictId(value || '');
                        setUpazilaId('');
                      }}
                      disabled={geoLoading}
                    >
                      <SelectTrigger>
                        <SelectValue
                          placeholder={geoLoading ? 'Loading locations...' : 'Select district'}
                        >
                          {displayDistrictName}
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
                      value={displayUpazilaId}
                      onValueChange={(value) => setUpazilaId(value || '')}
                      disabled={geoLoading || !districtId}
                    >
                      <SelectTrigger>
                        <SelectValue
                          placeholder={!districtId ? 'Select district first' : 'Select upazila'}
                        >
                          {displayUpazilaName}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {displayedUpazilas.map((upazila) => (
                          <SelectItem key={upazila.id} value={upazila.id}>
                            {upazila.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                <ProfileInfoItem
                  icon={UserRound}
                  label="Full name"
                  value={user.name || 'Not provided'}
                />
                <ProfileInfoItem icon={Mail} label="Email address" value={user.email} />
                <ProfileInfoItem
                  icon={Droplet}
                  label="Blood group"
                  value={user.bloodGroup || 'Not provided'}
                />
                <ProfileInfoItem icon={MapPin} label="Location" value={location} />
              </div>
            )}
          </CardContent>
          {isEditing && (
            <CardFooter className="flex flex-row flex-wrap justify-start gap-2">
              <Button type="button" variant="outline" onClick={cancelEditing} disabled={saving}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving || isUploading} className="gap-2">
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                {saving ? 'Saving...' : 'Save changes'}
              </Button>
            </CardFooter>
          )}
        </Card>
      </form>
    </div>
  );
}
