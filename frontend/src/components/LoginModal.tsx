/**
 * LoginModal Component - BeautyAI Frontend
 *
 * A tabbed login/register dialog with form validation.
 * Uses shadcn/ui components with a pink/beauty theme.
 */
import React, { useState, useCallback } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/useAuth';
import type { UserRole } from '@/api/auth';
import { Eye, EyeOff, User, Lock, Phone, Sparkles, Loader2 } from 'lucide-react';

interface LoginModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultTab?: 'login' | 'register';
}

const ROLE_OPTIONS: { value: UserRole; label: string }[] = [
  { value: 'CLIENT', label: '客户' },
  { value: 'BEAUTICIAN', label: '美容师' },
  { value: 'ADMIN', label: '管理员' },
  { value: 'BOSS', label: '老板' },
];

function validatePhone(phone: string): boolean {
  return /^1[3-9]\d{9}$/.test(phone);
}

function validatePassword(password: string): boolean {
  return password.length >= 6;
}

export default function LoginModal({ open, onOpenChange, defaultTab = 'login' }: LoginModalProps) {
  const { login, register, isLoading, error: authError, } = useAuth();

  const [tab, setTab] = useState<'login' | 'register'>(defaultTab);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('CLIENT');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Reset form when tab changes or modal opens/closes
  const resetForm = useCallback(() => {
    setPhone('');
    setPassword('');
    setConfirmPassword('');
    setName('');
    setRole('CLIENT');
    setShowPassword(false);
    setFieldErrors({});
    // Note: is available in context but might not be exposed
    // We just reset fieldErrors here
  }, []);

  const handleTabChange = useCallback(
    (value: string) => {
      setTab(value as 'login' | 'register');
      resetForm();
    },
    [resetForm],
  );

  const handleOpenChange = useCallback(
    (value: boolean) => {
      if (!value) {
        resetForm();
      }
      onOpenChange(value);
    },
    [onOpenChange, resetForm],
  );

  // Validate login form
  const validateLoginForm = (): boolean => {
    const errors: Record<string, string> = {};
    if (!phone.trim()) {
      errors.phone = '请输入手机号';
    } else if (!validatePhone(phone)) {
      errors.phone = '请输入11位有效手机号';
    }
    if (!password) {
      errors.password = '请输入密码';
    } else if (!validatePassword(password)) {
      errors.password = '密码至少6位';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Validate register form
  const validateRegisterForm = (): boolean => {
    const errors: Record<string, string> = {};
    if (!phone.trim()) {
      errors.phone = '请输入手机号';
    } else if (!validatePhone(phone)) {
      errors.phone = '请输入11位有效手机号';
    }
    if (!name.trim()) {
      errors.name = '请输入姓名';
    }
    if (!password) {
      errors.password = '请输入密码';
    } else if (!validatePassword(password)) {
      errors.password = '密码至少6位';
    }
    if (password !== confirmPassword) {
      errors.confirmPassword = '两次输入的密码不一致';
    }
    if (!role) {
      errors.role = '请选择角色';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle login submit
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateLoginForm()) return;

    try {
      await login(phone, password);
      handleOpenChange(false);
    } catch {
      // Error handled by auth context
    }
  };

  // Handle register submit
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateRegisterForm()) return;

    try {
      await register({ phone, password, name, role });
      handleOpenChange(false);
    } catch {
      // Error handled by auth context
    }
  };

  // Pink theme colors
  const pinkGradient = 'bg-gradient-to-r from-pink-500 to-rose-500';
  const pinkText = 'text-pink-600';
  const pinkBorder = 'border-pink-200';
  const pinkBg = 'bg-pink-50';
  const pinkRing = 'focus-visible:ring-pink-400';

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="sm:max-w-[420px] p-0 overflow-hidden border-0 shadow-2xl"
        showCloseButton={true}
      >
        {/* Header with pink gradient */}
        <div className={`${pinkGradient} px-6 py-8 text-white relative overflow-hidden`}>
          <div className="absolute top-0 right-0 opacity-10">
            <Sparkles className="w-32 h-32 -translate-y-8 translate-x-8" />
          </div>
          <DialogHeader className="relative z-10">
            <DialogTitle className="text-2xl font-semibold text-white text-center">
              {tab === 'login' ? '欢迎回来' : '创建账户'}
            </DialogTitle>
            <DialogDescription className="text-white/80 text-center text-sm mt-1">
              {tab === 'login'
                ? '登录 BeautyAI 智能美容管理系统'
                : '注册成为 BeautyAI 会员'}
            </DialogDescription>
          </DialogHeader>
        </div>

        {/* Tabs */}
        <Tabs
          value={tab}
          onValueChange={handleTabChange}
          className="px-6 pb-6"
        >
          <TabsList className="grid w-full grid-cols-2 mt-4 mb-6 bg-gray-100">
            <TabsTrigger
              value="login"
              className={`data-[state=active]:${pinkBg} data-[state=active]:${pinkText} data-[state=active]:shadow-sm`}
            >
              登录
            </TabsTrigger>
            <TabsTrigger
              value="register"
              className={`data-[state=active]:${pinkBg} data-[state=active]:${pinkText} data-[state=active]:shadow-sm`}
            >
              注册
            </TabsTrigger>
          </TabsList>

          {/* Global error */}
          {authError && (
            <div className="mb-4 p-3 rounded-md bg-red-50 border border-red-200 text-red-600 text-sm">
              {authError}
            </div>
          )}

          {/* Login Tab */}
          <TabsContent value="login">
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="login-phone" className="text-gray-700">
                  手机号
                </Label>
                <div className="relative">
                  <Phone className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${fieldErrors.phone ? 'text-red-400' : 'text-gray-400'}`} />
                  <Input
                    id="login-phone"
                    type="tel"
                    placeholder="请输入11位手机号"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      setFieldErrors((prev) => ({ ...prev, phone: '' }));
                    }}
                    className={`pl-10 ${pinkRing} ${fieldErrors.phone ? 'border-red-300 focus-visible:ring-red-200' : `${pinkBorder}`}`}
                    maxLength={11}
                  />
                </div>
                {fieldErrors.phone && (
                  <p className="text-red-500 text-xs">{fieldErrors.phone}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="login-password" className="text-gray-700">
                  密码
                </Label>
                <div className="relative">
                  <Lock className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${fieldErrors.password ? 'text-red-400' : 'text-gray-400'}`} />
                  <Input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="请输入密码"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setFieldErrors((prev) => ({ ...prev, password: '' }));
                    }}
                    className={`pl-10 pr-10 ${pinkRing} ${fieldErrors.password ? 'border-red-300 focus-visible:ring-red-200' : `${pinkBorder}`}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="text-red-500 text-xs">{fieldErrors.password}</p>
                )}
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className={`w-full ${pinkGradient} hover:from-pink-600 hover:to-rose-600 text-white font-medium py-2.5 rounded-lg transition-all duration-200 shadow-lg shadow-pink-200/50`}
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    登录中...
                  </span>
                ) : (
                  '登录'
                )}
              </Button>
            </form>
          </TabsContent>

          {/* Register Tab */}
          <TabsContent value="register">
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="reg-phone" className="text-gray-700">
                  手机号
                </Label>
                <div className="relative">
                  <Phone className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${fieldErrors.phone ? 'text-red-400' : 'text-gray-400'}`} />
                  <Input
                    id="reg-phone"
                    type="tel"
                    placeholder="请输入11位手机号"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      setFieldErrors((prev) => ({ ...prev, phone: '' }));
                    }}
                    className={`pl-10 ${pinkRing} ${fieldErrors.phone ? 'border-red-300 focus-visible:ring-red-200' : `${pinkBorder}`}`}
                    maxLength={11}
                  />
                </div>
                {fieldErrors.phone && (
                  <p className="text-red-500 text-xs">{fieldErrors.phone}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="reg-name" className="text-gray-700">
                  姓名
                </Label>
                <div className="relative">
                  <User className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${fieldErrors.name ? 'text-red-400' : 'text-gray-400'}`} />
                  <Input
                    id="reg-name"
                    type="text"
                    placeholder="请输入您的姓名"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setFieldErrors((prev) => ({ ...prev, name: '' }));
                    }}
                    className={`pl-10 ${pinkRing} ${fieldErrors.name ? 'border-red-300 focus-visible:ring-red-200' : `${pinkBorder}`}`}
                  />
                </div>
                {fieldErrors.name && (
                  <p className="text-red-500 text-xs">{fieldErrors.name}</p>
                )}
              </div>

              {/* Role Selection */}
              <div className="space-y-2">
                <Label className="text-gray-700">角色</Label>
                <div className="grid grid-cols-2 gap-2">
                  {ROLE_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        setRole(opt.value);
                        setFieldErrors((prev) => ({ ...prev, role: '' }));
                      }}
                      className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 border ${
                        role === opt.value
                          ? `${pinkBg} ${pinkText} ${pinkBorder} shadow-sm`
                          : 'bg-white text-gray-600 border-gray-200 hover:border-pink-200 hover:bg-pink-50/50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                {fieldErrors.role && (
                  <p className="text-red-500 text-xs">{fieldErrors.role}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="reg-password" className="text-gray-700">
                  密码
                </Label>
                <div className="relative">
                  <Lock className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${fieldErrors.password ? 'text-red-400' : 'text-gray-400'}`} />
                  <Input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="至少6位密码"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setFieldErrors((prev) => ({ ...prev, password: '' }));
                    }}
                    className={`pl-10 pr-10 ${pinkRing} ${fieldErrors.password ? 'border-red-300 focus-visible:ring-red-200' : `${pinkBorder}`}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="text-red-500 text-xs">{fieldErrors.password}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="reg-confirm" className="text-gray-700">
                  确认密码
                </Label>
                <Input
                  id="reg-confirm"
                  type="password"
                  placeholder="再次输入密码"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, confirmPassword: '' }));
                  }}
                  className={`${pinkRing} ${fieldErrors.confirmPassword ? 'border-red-300 focus-visible:ring-red-200' : `${pinkBorder}`}`}
                />
                {fieldErrors.confirmPassword && (
                  <p className="text-red-500 text-xs">{fieldErrors.confirmPassword}</p>
                )}
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className={`w-full ${pinkGradient} hover:from-pink-600 hover:to-rose-600 text-white font-medium py-2.5 rounded-lg transition-all duration-200 shadow-lg shadow-pink-200/50`}
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    注册中...
                  </span>
                ) : (
                  '注册'
                )}
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
