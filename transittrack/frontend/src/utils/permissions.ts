import { UserProfile } from '../services/api';

export type Role = UserProfile['role'];

export function hasRole(user: UserProfile | null, allowed: Role[]): boolean {
  if (!user) return false;
  return allowed.includes(user.role);
}

export function canCreateRestaurant(user: UserProfile | null): boolean {
  return hasRole(user, ['owner']);
}

export function canManageMembers(user: UserProfile | null): boolean {
  return hasRole(user, ['owner', 'manager']);
}

export function canViewAnalytics(user: UserProfile | null): boolean {
  return hasRole(user, ['owner', 'manager']);
}

export function canLogWaste(user: UserProfile | null): boolean {
  return hasRole(user, ['owner', 'manager', 'staff']);
}
