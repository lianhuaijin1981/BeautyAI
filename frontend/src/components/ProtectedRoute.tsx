/**
 * ProtectedRoute Component - BeautyAI Frontend
 *
 * Route guard that checks authentication and role permissions.
 * Shows LoginModal if not authenticated, shows forbidden message if no role access.
 */
import React, { useState } from 'react';
import { } from 'react-router';
import { useAuth } from '@/hooks/useAuth';
import LoginModal from './LoginModal';
import { ShieldAlert, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRoles?: string[];
  redirectTo?: string;
}

export default function ProtectedRoute({
  children,
  requiredRoles = [],
  redirectTo = '/',
}: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, isInitialized, hasRole, user } = useAuth();
  const [showLogin, setShowLogin] = useState(false);

  // Wait for auth initialization
  if (!isInitialized || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-pink-500" />
          <p className="text-gray-500 text-sm">加载中...</p>
        </div>
      </div>
    );
  }

  // Not authenticated - show login modal
  if (!isAuthenticated) {
    return (
      <>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="flex flex-col items-center gap-4 text-center">
            <ShieldAlert className="w-16 h-16 text-pink-300" />
            <h2 className="text-xl font-semibold text-gray-800">需要登录</h2>
            <p className="text-gray-500 max-w-xs">
              您需要先登录才能访问此页面
            </p>
            <Button
              onClick={() => setShowLogin(true)}
              className="bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white px-8"
            >
              立即登录
            </Button>
          </div>
        </div>
        <LoginModal open={showLogin} onOpenChange={setShowLogin} />
      </>
    );
  }

  // Authenticated but no required role
  if (requiredRoles.length > 0 && !hasRole(requiredRoles)) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4 text-center">
          <ShieldAlert className="w-16 h-16 text-orange-300" />
          <h2 className="text-xl font-semibold text-gray-800">访问受限</h2>
          <p className="text-gray-500 max-w-xs">
            您的角色 <strong>{user?.role}</strong> 无权访问此页面
          </p>
          <Button
            variant="outline"
            onClick={() => {
              window.location.href = redirectTo;
            }}
          >
            返回首页
          </Button>
        </div>
      </div>
    );
  }

  // All checks passed, render children
  return <>{children}</>;
}
