import type { CatalogItem } from './types'

export const CATALOG_ITEMS: CatalogItem[] = [
  {
    key: 'new-laptop',
    name: 'New laptop',
    description: 'Request a standard-issue laptop for a new hire or a replacement.',
    icon: 'Laptop',
    category: 'Hardware',
    defaultPriority: 'P3',
    defaultSlaHours: 72,
  },
  {
    key: 'software-license',
    name: 'Software license',
    description: 'Request a paid software license or seat assignment.',
    icon: 'KeyRound',
    category: 'Software',
    defaultPriority: 'P3',
    defaultSlaHours: 48,
  },
  {
    key: 'access-request',
    name: 'Access request',
    description: 'Request access to an application, system, or shared resource.',
    icon: 'ShieldCheck',
    category: 'Access',
    defaultPriority: 'P2',
    defaultSlaHours: 24,
  },
  {
    key: 'password-reset',
    name: 'Password reset',
    description: 'Reset a forgotten or expired account password.',
    icon: 'LockKeyhole',
    category: 'Access',
    defaultPriority: 'P2',
    defaultSlaHours: 4,
  },
  {
    key: 'onboarding',
    name: 'Employee onboarding',
    description: 'Provision accounts, hardware, and access for a new starter.',
    icon: 'UserPlus',
    category: 'Service',
    defaultPriority: 'P2',
    defaultSlaHours: 120,
  },
  {
    key: 'peripheral',
    name: 'Monitor / peripheral',
    description: 'Request a monitor, dock, keyboard, or other peripheral.',
    icon: 'Monitor',
    category: 'Hardware',
    defaultPriority: 'P4',
    defaultSlaHours: 96,
  },
]

export function catalogItem(key: string): CatalogItem | undefined {
  return CATALOG_ITEMS.find((c) => c.key === key)
}
