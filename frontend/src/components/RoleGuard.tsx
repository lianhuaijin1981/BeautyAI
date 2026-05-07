/**
 * RoleGuard Component - BeautyAI Frontend
 *
 * Component-level role permission control.
 * Conditionally renders children based on user role.
 * Can render fallback content or return null when no access.
 */
import React from 'react';
import { useAuth } from '@/hooks/useAuth';

interface RoleGuardProps {
  /** List of allowed roles */
  allowedRoles: string[];
  /** Content to render when role matches */
  children: React.ReactNode;
  /** Optional fallback content when role doesn't match (default: null) */
  fallback?: React.ReactNode;
  /** If true, always render children regardless of role (for dev) */
  debugBypass?: boolean;
}

export default function RoleGuard({
  allowedRoles,
  children,
  fallback = null,
  debugBypass = false,
}: RoleGuardProps) {
  const { isAuthenticated, hasRole } = useAuth();

  // Dev bypass
  if (debugBypass) {
    return <>{children}</>;
  }

  // Not authenticated or no matching role
  if (!isAuthenticated || !hasRole(allowedRoles)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}

/** Convenience component for admin-only content */
export function AdminGuard({ children, fallback }: { children: React.ReactNode; fallback?: React.ReactNode }) {
  return (
    <RoleGuard allowedRoles={['ADMIN', 'BOSS']} fallback={fallback}>
      {children}
    </RoleGuard>
  );
}

/** Convenience component for boss-only content */
export function BossGuard({ children, fallback }: { children: React.ReactNode; fallback?: React.ReactNode }) {
  return (
    <RoleGuard allowedRoles={['BOSS']} fallback={fallback}>
      {children}
    </RoleGuard>
  );
}

/** Convenience component for beautician+ access */
export function StaffGuard({ children, fallback }: { children: React.ReactNode; fallback?: React.ReactNode }) {
  return (
    <RoleGuard allowedRoles={['BEAUTICIAN', 'ADMIN', 'BOSS']} fallback={fallback}>
      {children}
    </RoleGuard>
  );
}
