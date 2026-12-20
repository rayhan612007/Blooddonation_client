import districtsRaw from '@/data/districts.json';
import upazilasRaw from '@/data/upazilas.json';
import { BloodGroup } from '@/types';

export interface DistrictItem {
  id: string;
  division_id: string;
  name: string;
  bn_name: string;
}

export interface UpazilaItem {
  id: string;
  district_id: string;
  name: string;
  bn_name: string;
}

interface PhpMyAdminTable<T> {
  type: string;
  name?: string;
  data?: T[];
}

function extractTableData<T>(raw: unknown): T[] {
  if (!Array.isArray(raw)) return [];
  const table = (raw as PhpMyAdminTable<T>[]).find((item) => item.type === 'table');
  return table?.data ?? [];
}

export const DISTRICTS: DistrictItem[] = extractTableData<DistrictItem>(districtsRaw).sort(
  (a, b) => a.name.localeCompare(b.name)
);

export const UPAZILAS: UpazilaItem[] = extractTableData<UpazilaItem>(upazilasRaw).sort(
  (a, b) => a.name.localeCompare(b.name)
);

export function getUpazilasByDistrictName(districtName: string): UpazilaItem[] {
  const district = DISTRICTS.find(
    (d) => d.name.toLowerCase() === districtName.toLowerCase()
  );
  if (!district) return [];
  return UPAZILAS.filter((u) => u.district_id === district.id);
}

export const BLOOD_GROUPS: BloodGroup[] = [
  'A+',
  'A-',
  'B+',
  'B-',
  'AB+',
  'AB-',
  'O+',
  'O-',
];
