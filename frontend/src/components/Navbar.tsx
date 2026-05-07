import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router'
import { Menu, X, User, LogOut, Settings, ChevronDown, Loader2, Crown } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import LoginModal from './LoginModal'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'

const navLinks = [
  { label: '功能', href: '/#features' },
  { label: '解决方案', href: '/#solutions' },
  { label: 'AI 决策', href: '/#ai-decision' },
  { label: '定价', href: '/#pricing' },
]

/** Get role display label and color */
function getRoleMeta(role: string) {
  switch (role) {
    case 'BOSS':
      return { label: '老板', color: 'bg-amber-100 text-amber-700' }
    case 'ADMIN':
      return { label: '管理员', color: 'bg-purple-100 text-purple-700' }
    case 'BEAUTICIAN':
      return { label: '美容师', color: 'bg-pink-100 text-pink-700' }
    case 'CLIENT':
      return { label: '客户', color: 'bg-blue-100 text-blue-700' }
    default:
      return { label: role, color: 'bg-gray-100 text-gray-700' }
  }
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [loginOpen, setLoginOpen] = useState(false)
  const { user, isAuthenticated, isLoading, logout } = useAuth()
  const location = useLocation()

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 100)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Close mobile menu on route change
  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  // Handle logout: call API then refresh page
  const handleLogout = async () => {
    await logout()
    window.location.reload()
  }

  // Get user initials for avatar fallback
  const getInitials = (name: string) => {
    if (!name) return 'U'
    return name.slice(0, 2).toUpperCase()
  }

  // Portal links based on role
  const getPortalLinks = () => {
    if (!user) return []
    const links = []
    if (user.role === 'BOSS' || user.role === 'ADMIN') {
      links.push({ label: '管理后台', href: '/admin', icon: Settings })
      links.push({ label: '老板视图', href: '/boss', icon: Crown })
    }
    if (user.role === 'BEAUTICIAN') {
      links.push({ label: '工作台', href: '/beautician', icon: Settings })
    }
    if (user.role === 'CLIENT') {
      links.push({ label: '我的预约', href: '/client', icon: User })
    }
    return links
  }

  return (
    <>
      <nav
        className="fixed top-0 left-0 right-0 z-50 transition-all duration-300 ease-out"
        style={{
          height: 72,
          backgroundColor: scrolled ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.4)',
          backdropFilter: scrolled ? 'blur(12px)' : 'none',
          borderBottom: `1px solid ${scrolled ? '#CCCCCC' : '#DDDDDD'}`,
        }}
      >
        <div className="mx-auto flex h-full items-center justify-between px-6" style={{ maxWidth: 1200 }}>
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <span className="font-display text-lg font-semibold tracking-tight gradient-text">
              BeautyAI
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-sm font-body text-[#555555] hover:text-[#111111] transition-colors duration-300"
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Desktop Right Section - Auth */}
          <div className="hidden md:flex items-center gap-4">
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin text-pink-400" />
            ) : isAuthenticated && user ? (
              <DropdownMenu>
                <DropdownMenuTrigger className="flex items-center gap-2 outline-none focus:outline-none group">
                  <Avatar className="w-8 h-8 border-2 border-pink-200 group-hover:border-pink-400 transition-colors">
                    <AvatarImage src={user.avatar} alt={user.name} />
                    <AvatarFallback className="bg-gradient-to-br from-pink-400 to-rose-500 text-white text-xs">
                      {getInitials(user.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col items-start">
                    <span className="text-sm font-medium text-gray-800 leading-tight">
                      {user.name}
                    </span>
                    <span className="text-[10px] leading-tight">
                      <span className={`inline-block px-1.5 py-0.5 rounded-full ${getRoleMeta(user.role).color}`}>
                        {getRoleMeta(user.role).label}
                      </span>
                    </span>
                  </div>
                  <ChevronDown className="w-4 h-4 text-gray-400 group-hover:text-gray-600 transition-colors" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52">
                  {/* Portal links */}
                  {getPortalLinks().map((link) => (
                    <DropdownMenuItem key={link.href} asChild className="cursor-pointer">
                      <Link to={link.href} className="flex items-center gap-2">
                        <link.icon className="w-4 h-4" />
                        {link.label}
                      </Link>
                    </DropdownMenuItem>
                  ))}
                  {getPortalLinks().length > 0 && <DropdownMenuSeparator />}

                  {/* User info */}
                  <div className="px-2 py-1.5 text-xs text-gray-500">
                    {user.phone}
                  </div>
                  <DropdownMenuSeparator />

                  {/* Logout */}
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="cursor-pointer text-red-600 focus:text-red-600 focus:bg-red-50"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    退出登录
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <>
                <button
                  onClick={() => setLoginOpen(true)}
                  className="text-sm font-body text-[#555555] hover:text-[#111111] transition-colors duration-300"
                >
                  登录
                </button>
                <Link
                  to="/client"
                  className="inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-body transition-all duration-300 ease-out bg-brand text-white hover:opacity-90"
                >
                  预约演示
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className="md:hidden p-2"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu Overlay */}
        {menuOpen && (
          <div
            className="fixed inset-0 z-40 flex flex-col items-center justify-start pt-20 gap-6 md:hidden"
            style={{
              top: 72,
              backgroundColor: 'rgba(255,255,255,0.95)',
              backdropFilter: 'blur(16px)',
            }}
          >
            {/* Nav links */}
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-lg font-body text-[#111111]"
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </a>
            ))}

            {/* Mobile auth section */}
            <div className="w-full px-8 mt-4">
              {isAuthenticated && user ? (
                <div className="flex flex-col items-center gap-4">
                  <Avatar className="w-16 h-16 border-2 border-pink-200">
                    <AvatarImage src={user.avatar} alt={user.name} />
                    <AvatarFallback className="bg-gradient-to-br from-pink-400 to-rose-500 text-white text-lg">
                      {getInitials(user.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="text-center">
                    <p className="font-medium text-gray-800">{user.name}</p>
                    <p className="text-sm text-gray-500">{user.phone}</p>
                    <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-xs ${getRoleMeta(user.role).color}`}>
                      {getRoleMeta(user.role).label}
                    </span>
                  </div>
                  {/* Portal links */}
                  <div className="flex flex-col gap-2 w-full">
                    {getPortalLinks().map((link) => (
                      <Link
                        key={link.href}
                        to={link.href}
                        className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-sm font-body bg-gray-50 text-gray-700 hover:bg-pink-50 transition-colors"
                        onClick={() => setMenuOpen(false)}
                      >
                        <link.icon className="w-4 h-4" />
                        {link.label}
                      </Link>
                    ))}
                  </div>
                  <button
                    onClick={() => {
                      handleLogout()
                      setMenuOpen(false)
                    }}
                    className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-lg text-sm font-body text-red-600 bg-red-50 hover:bg-red-100 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    退出登录
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-4">
                  <button
                    onClick={() => {
                      setLoginOpen(true)
                      setMenuOpen(false)
                    }}
                    className="w-full inline-flex items-center justify-center rounded-full px-6 py-3 text-sm font-body bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-lg shadow-pink-200/50"
                  >
                    登录 / 注册
                  </button>
                  <Link
                    to="/client"
                    className="w-full inline-flex items-center justify-center rounded-full px-6 py-3 text-sm font-body bg-gray-100 text-gray-700"
                    onClick={() => setMenuOpen(false)}
                  >
                    预约演示
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Login Modal */}
      <LoginModal open={loginOpen} onOpenChange={setLoginOpen} />
    </>
  )
}
