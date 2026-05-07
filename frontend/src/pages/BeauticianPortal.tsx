import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  CalendarDays,
  ClipboardList,
  Users,
  Clock,
  Star,
  DollarSign,
  UserCircle,
  CheckCircle,
  XCircle,
  QrCode,
  Search,
  ChevronRight,
  MapPin,
  TrendingUp,
  Award,
  MessageCircle,
  Send,
  Bell,
  LogIn,
  LogOut,
  FileText,
  BarChart3,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  todayAppointments,
  weeklySchedule,
  orders,
  clientRecords,
  attendanceRecords,
  exceptionRequests,
  performanceHistory,
  currentPerformance,
  salaryRecords,
  customerReviews,
  notifications,
  beauticianProfile,
  dashboardStats,
} from '@/data/beauticianData';
import type { ClientRecord } from '@/data/beauticianData';

/* ------------------------------------------------------------------ */
/*  Animation helpers                                                 */
/* ------------------------------------------------------------------ */
const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const staggerItem = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] } },
};

/* ------------------------------------------------------------------ */
/*  Utility components                                                */
/* ------------------------------------------------------------------ */
function StatusBadge({ status, text }: { status: string; text: string }) {
  const colorMap: Record<string, string> = {
    normal: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    late: 'bg-amber-50 text-amber-600 border-amber-200',
    earlyLeave: 'bg-orange-50 text-orange-600 border-orange-200',
    absent: 'bg-red-50 text-danger border-red-200',
    leave: 'bg-gray-100 text-gray-500 border-gray-200',
    confirmed: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    pending: 'bg-amber-50 text-amber-600 border-amber-200',
    completed: 'bg-blue-50 text-ai-btn border-blue-200',
    verified: 'bg-purple-50 text-ai-primary border-purple-200',
    cancelled: 'bg-red-50 text-danger border-red-200',
    approved: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    rejected: 'bg-red-50 text-danger border-red-200',
    available: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    booked: 'bg-brand/10 text-brand border-brand/20',
    rest: 'bg-gray-100 text-gray-400 border-gray-200',
    requested: 'bg-amber-50 text-amber-600 border-amber-200',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${colorMap[status] || colorMap.pending}`}>
      {text}
    </span>
  );
}

function SectionCard({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-white rounded-xl p-6 shadow-card ${className}`}>
      {children}
    </div>
  );
}

function SectionTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-6">
      <h3 className="font-display text-xl font-light text-[#111111]">{title}</h3>
      {subtitle && <p className="text-sm text-text-secondary mt-1">{subtitle}</p>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  1. Today Dashboard Tab                                            */
/* ------------------------------------------------------------------ */
function TodayDashboard() {
  const [localNotifications, setLocalNotifications] = useState(notifications);
  const unreadCount = localNotifications.filter((n) => !n.read).length;

  const markAsRead = (id: string) => {
    setLocalNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const progressPercent = Math.min(
    Math.round((dashboardStats.monthlyRevenue / dashboardStats.monthlyTarget) * 100),
    100
  );

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-6">
      {/* Welcome header */}
      <motion.div variants={staggerItem} className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-light text-[#111111]">
            早安，<span className="gradient-text">{beauticianProfile.name}</span>
          </h2>
          <p className="text-sm text-text-secondary mt-1">
            今天是 {new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}
          </p>
        </div>
        <div className="relative">
          <button className="p-2 rounded-full hover:bg-gray-100 transition-colors relative">
            <Bell size={20} className="text-[#555555]" />
            {unreadCount > 0 && (
              <span className="absolute top-0 right-0 h-4 w-4 bg-brand text-white text-[10px] rounded-full flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>
        </div>
      </motion.div>

      {/* Stats cards */}
      <motion.div variants={staggerItem} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: '今日预约', value: dashboardStats.todayAppointments, icon: CalendarDays, color: 'text-brand' },
          { label: '待确认', value: dashboardStats.pendingConfirmations, icon: Clock, color: 'text-warning' },
          { label: '今日业绩', value: `¥${dashboardStats.todayRevenue.toLocaleString()}`, icon: DollarSign, color: 'text-success' },
          { label: '本月绩效', value: `${dashboardStats.monthlyPerformance}`, icon: Star, color: 'text-ai-primary' },
        ].map((stat) => (
          <SectionCard key={stat.label} className="flex items-center gap-4">
            <div className={`p-3 rounded-xl bg-gray-50 ${stat.color}`}>
              <stat.icon size={24} />
            </div>
            <div>
              <p className="text-2xl font-mono font-bold text-[#111111]">{stat.value}</p>
              <p className="text-xs text-text-secondary">{stat.label}</p>
            </div>
          </SectionCard>
        ))}
      </motion.div>

      {/* Two column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's appointments */}
        <motion.div variants={staggerItem} className="lg:col-span-2 space-y-4">
          <SectionTitle title="今日预约" subtitle={`共 ${todayAppointments.length} 个预约`} />
          <div className="space-y-3">
            {todayAppointments.map((apt, idx) => (
              <motion.div
                key={apt.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1, duration: 0.4 }}
                className="bg-white rounded-xl p-4 shadow-card flex items-center gap-4 hover:shadow-card-hover transition-shadow"
              >
                <div className="flex flex-col items-center justify-center w-16 h-16 rounded-xl bg-brand/5 text-brand">
                  <span className="text-lg font-mono font-bold">{apt.time.split(':')[0]}</span>
                  <span className="text-xs font-mono">{apt.time.split(':')[1]}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-[#111111] truncate">{apt.clientName}</span>
                    <StatusBadge status={apt.status} text={apt.status === 'confirmed' ? '已确认' : apt.status === 'pending' ? '待确认' : '已完成'} />
                  </div>
                  <p className="text-sm text-text-secondary mt-0.5">{apt.service}</p>
                  {apt.notes && <p className="text-xs text-warning mt-0.5">{apt.notes}</p>}
                </div>
                <span className="text-xs text-text-secondary whitespace-nowrap">{apt.duration}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Right sidebar */}
        <motion.div variants={staggerItem} className="space-y-6">
          {/* Attendance card */}
          <SectionCard>
            <SectionTitle title="考勤状态" />
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 rounded-full bg-emerald-50">
                <CheckCircle size={24} className="text-success" />
              </div>
              <div>
                <p className="font-medium text-[#111111]">已打卡上班</p>
                <p className="text-sm text-text-secondary">{dashboardStats.clockInTime}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg bg-success/10 text-success text-sm font-medium hover:bg-success/20 transition-colors">
                <LogIn size={16} /> 上班打卡
              </button>
              <button className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg bg-gray-100 text-gray-500 text-sm font-medium hover:bg-gray-200 transition-colors">
                <LogOut size={16} /> 下班打卡
              </button>
            </div>
          </SectionCard>

          {/* Monthly progress */}
          <SectionCard>
            <SectionTitle title="本月业绩进度" />
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-text-secondary">已完成</span>
              <span className="text-sm font-mono font-bold text-[#111111]">
                ¥{dashboardStats.monthlyRevenue.toLocaleString()} / ¥{dashboardStats.monthlyTarget.toLocaleString()}
              </span>
            </div>
            <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{ background: 'linear-gradient(to right, #e04496, #FDD7FF)' }}
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 1.2, ease: 'easeOut' }}
              />
            </div>
            <p className="text-xs text-text-secondary mt-2">{progressPercent}% 已完成</p>
          </SectionCard>

          {/* Notifications */}
          <SectionCard>
            <SectionTitle title="待处理通知" />
            <div className="space-y-3">
              {localNotifications.slice(0, 3).map((notif) => (
                <div
                  key={notif.id}
                  onClick={() => markAsRead(notif.id)}
                  className={`p-3 rounded-lg cursor-pointer transition-colors ${notif.read ? 'bg-gray-50 opacity-60' : 'bg-amber-50/50 hover:bg-amber-50'}`}
                >
                  <div className="flex items-center gap-2">
                    {!notif.read && <div className="w-2 h-2 rounded-full bg-brand flex-shrink-0" />}
                    <span className="text-sm font-medium text-[#111111]">{notif.title}</span>
                  </div>
                  <p className="text-xs text-text-secondary mt-1">{notif.message}</p>
                  <p className="text-[10px] text-text-secondary mt-1">{notif.time}</p>
                </div>
              ))}
            </div>
          </SectionCard>
        </motion.div>
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  2. Schedule Management Tab                                        */
/* ------------------------------------------------------------------ */
function ScheduleManagement() {
  const [viewMode, setViewMode] = useState<'week' | 'month'>('week');

  const statusLegend = [
    { label: '可预约', color: 'bg-emerald-100', textColor: 'text-emerald-600' },
    { label: '已预约', color: 'bg-[#FDD7FF]', textColor: 'text-brand' },
    { label: '休息', color: 'bg-gray-100', textColor: 'text-gray-400' },
    { label: '调休申请中', color: 'bg-amber-100', textColor: 'text-amber-600' },
  ];

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-6">
      <motion.div variants={staggerItem} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-light text-[#111111]">排班管理</h2>
          <p className="text-sm text-text-secondary mt-1">查看和管理您的每周工作安排</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode('week')}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${viewMode === 'week' ? 'bg-white text-[#111111] shadow-sm' : 'text-text-secondary'}`}
            >
              周视图
            </button>
            <button
              onClick={() => setViewMode('month')}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${viewMode === 'month' ? 'bg-white text-[#111111] shadow-sm' : 'text-text-secondary'}`}
            >
              月视图
            </button>
          </div>
          <button className="pill-btn">
            <FileText size={16} className="mr-1.5" />
            申请调休
          </button>
        </div>
      </motion.div>

      {/* Legend */}
      <motion.div variants={staggerItem} className="flex flex-wrap gap-4">
        {statusLegend.map((item) => (
          <div key={item.label} className="flex items-center gap-2">
            <div className={`w-4 h-4 rounded ${item.color}`} />
            <span className={`text-xs ${item.textColor}`}>{item.label}</span>
          </div>
        ))}
      </motion.div>

      {/* Weekly schedule grid */}
      <motion.div variants={staggerItem} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {weeklySchedule.map((day) => (
          <SectionCard key={day.day} className={`${day.day === '周日' ? 'opacity-60' : ''}`}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h4 className="font-medium text-[#111111]">{day.day}</h4>
                <p className="text-xs text-text-secondary">{day.date}</p>
              </div>
              {day.day === '周日' && <span className="text-xs text-text-secondary bg-gray-100 px-2 py-0.5 rounded-full">休息日</span>}
            </div>
            <div className="space-y-2">
              {day.slots.map((slot, idx) => (
                <div
                  key={idx}
                  className={`p-2.5 rounded-lg text-xs ${
                    slot.status === 'available'
                      ? 'bg-emerald-50 text-emerald-700'
                      : slot.status === 'booked'
                      ? 'bg-[#FDD7FF]/40 text-brand'
                      : slot.status === 'rest'
                      ? 'bg-gray-50 text-gray-400'
                      : slot.status === 'requested'
                      ? 'bg-amber-50 text-amber-700'
                      : 'bg-gray-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono">{slot.time}</span>
                    <StatusBadge
                      status={slot.status}
                      text={
                        slot.status === 'available'
                          ? '可预约'
                          : slot.status === 'booked'
                          ? '已预约'
                          : slot.status === 'rest'
                          ? '休息'
                          : slot.status === 'requested'
                          ? '申请中'
                          : ''
                      }
                    />
                  </div>
                  {slot.client && (
                    <p className="mt-1 text-[11px]">
                      {slot.client} · {slot.service}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </SectionCard>
        ))}
      </motion.div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  3. Order Management Tab                                           */
/* ------------------------------------------------------------------ */
function OrderManagement() {
  const [filter, setFilter] = useState<string>('all');
  const [localOrders, setLocalOrders] = useState(orders);
  const [showQR, setShowQR] = useState(false);

  const filteredOrders = filter === 'all' ? localOrders : localOrders.filter((o) => o.status === filter);

  const handleConfirm = (id: string) => {
    setLocalOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status: 'confirmed' as const } : o)));
  };

  const handleReject = (id: string) => {
    setLocalOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status: 'cancelled' as const, rejectReason: '时间冲突' } : o)));
  };

  const filterButtons = [
    { key: 'all', label: '全部' },
    { key: 'pending', label: '待确认' },
    { key: 'confirmed', label: '已确认' },
    { key: 'verified', label: '已核销' },
    { key: 'cancelled', label: '已取消' },
  ];

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-6">
      <motion.div variants={staggerItem} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-light text-[#111111]">订单管理</h2>
          <p className="text-sm text-text-secondary mt-1">管理您的预约订单，确认或核销服务</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
            <input
              type="text"
              placeholder="搜索订单..."
              className="pl-9 pr-4 py-2 rounded-lg border border-border-light text-sm focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand/20 w-48"
            />
          </div>
          <button
            onClick={() => setShowQR(!showQR)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-brand text-white text-sm hover:opacity-90 transition-opacity"
          >
            <QrCode size={16} />
            扫码核销
          </button>
        </div>
      </motion.div>

      {/* QR Scan simulation */}
      <AnimatePresence>
        {showQR && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <SectionCard className="flex flex-col items-center justify-center py-12">
              <div className="w-48 h-48 border-2 border-dashed border-brand/30 rounded-xl flex flex-col items-center justify-center bg-brand/5 relative">
                <QrCode size={64} className="text-brand/40" />
                <div className="absolute inset-0 border-2 border-brand rounded-xl opacity-50">
                  <motion.div
                    className="w-full h-0.5 bg-brand"
                    animate={{ top: ['0%', '100%', '0%'] }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                    style={{ position: 'absolute' }}
                  />
                </div>
                <p className="text-xs text-text-secondary mt-4">将客户二维码对准扫描框</p>
              </div>
              <button
                onClick={() => setShowQR(false)}
                className="mt-4 text-sm text-text-secondary hover:text-[#111111] transition-colors"
              >
                关闭扫描
              </button>
            </SectionCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filter tabs */}
      <motion.div variants={staggerItem} className="flex flex-wrap gap-2">
        {filterButtons.map((btn) => (
          <button
            key={btn.key}
            onClick={() => setFilter(btn.key)}
            className={`px-4 py-1.5 rounded-full text-sm transition-all ${
              filter === btn.key ? 'bg-brand text-white' : 'bg-gray-100 text-text-secondary hover:bg-gray-200'
            }`}
          >
            {btn.label}
          </button>
        ))}
      </motion.div>

      {/* Orders list */}
      <motion.div variants={staggerItem}>
        <div className="bg-white rounded-xl shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border-light">
                  <th className="text-left px-6 py-3 text-xs font-medium text-text-secondary uppercase tracking-wider">订单号</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-text-secondary uppercase tracking-wider">客户</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-text-secondary uppercase tracking-wider">服务项目</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-text-secondary uppercase tracking-wider">时间</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-text-secondary uppercase tracking-wider">金额</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-text-secondary uppercase tracking-wider">状态</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-text-secondary uppercase tracking-wider">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredOrders.map((order, idx) => (
                  <motion.tr
                    key={order.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="hover:bg-gray-50/50 transition-colors"
                  >
                    <td className="px-6 py-4 text-sm font-mono text-[#111111]">{order.id}</td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-sm font-medium text-[#111111]">{order.clientName}</p>
                        <p className="text-xs text-text-secondary">{order.clientPhone}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-[#111111]">{order.service}</td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-sm text-[#111111]">{order.date}</p>
                        <p className="text-xs text-text-secondary">{order.time}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm font-mono font-medium text-[#111111]">¥{order.amount}</td>
                    <td className="px-6 py-4">
                      <StatusBadge
                        status={order.status}
                        text={
                          order.status === 'pending'
                            ? '待确认'
                            : order.status === 'confirmed'
                            ? '已确认'
                            : order.status === 'verified'
                            ? '已核销'
                            : '已取消'
                        }
                      />
                    </td>
                    <td className="px-6 py-4">
                      {order.status === 'pending' && (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleConfirm(order.id)}
                            className="p-1.5 rounded-lg bg-emerald-50 text-success hover:bg-emerald-100 transition-colors"
                            title="确认"
                          >
                            <CheckCircle size={16} />
                          </button>
                          <button
                            onClick={() => handleReject(order.id)}
                            className="p-1.5 rounded-lg bg-red-50 text-danger hover:bg-red-100 transition-colors"
                            title="拒绝"
                          >
                            <XCircle size={16} />
                          </button>
                        </div>
                      )}
                      {order.status === 'confirmed' && (
                        <button className="text-xs text-brand hover:underline">待核销</button>
                      )}
                      {order.rejectReason && <span className="text-xs text-text-secondary">{order.rejectReason}</span>}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredOrders.length === 0 && (
            <div className="py-12 text-center text-text-secondary text-sm">暂无订单</div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  4. Client Records Tab                                             */
/* ------------------------------------------------------------------ */
function ClientRecords() {
  const [selectedClient, setSelectedClient] = useState<ClientRecord | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredClients = clientRecords.filter(
    (c) =>
      c.name.includes(searchTerm) ||
      c.skinType.includes(searchTerm) ||
      c.preferences.some((p) => p.includes(searchTerm))
  );

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-6">
      <motion.div variants={staggerItem} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-light text-[#111111]">客户记录</h2>
          <p className="text-sm text-text-secondary mt-1">管理客户服务档案，记录服务细节</p>
        </div>
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
          <input
            type="text"
            placeholder="搜索客户..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 pr-4 py-2 rounded-lg border border-border-light text-sm focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand/20 w-56"
          />
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Client list */}
        <motion.div variants={staggerItem} className="lg:col-span-1 space-y-3">
          {filteredClients.map((client) => (
            <div
              key={client.id}
              onClick={() => setSelectedClient(client)}
              className={`p-4 rounded-xl cursor-pointer transition-all ${
                selectedClient?.id === client.id
                  ? 'bg-white shadow-card border-2 border-brand/20'
                  : 'bg-white shadow-card hover:shadow-card-hover'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand to-brand-light flex items-center justify-center text-white text-sm font-medium">
                  {client.name[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-[#111111]">{client.name}</p>
                  <p className="text-xs text-text-secondary">{client.skinType} · {client.totalVisits}次到店</p>
                </div>
                <ChevronRight size={16} className="text-text-secondary" />
              </div>
            </div>
          ))}
        </motion.div>

        {/* Client detail */}
        <motion.div variants={staggerItem} className="lg:col-span-2">
          {selectedClient ? (
            <div className="space-y-4">
              {/* Client info card */}
              <SectionCard>
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-brand to-brand-light flex items-center justify-center text-white text-xl font-medium">
                    {selectedClient.name[0]}
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-light text-[#111111]">{selectedClient.name}</h3>
                    <p className="text-sm text-text-secondary">{selectedClient.skinType} · 最近到店 {selectedClient.lastVisit}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-text-secondary uppercase tracking-wider mb-2">过敏/禁忌</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedClient.allergies.length > 0 ? (
                        selectedClient.allergies.map((a) => (
                          <span key={a} className="px-2.5 py-1 rounded-full bg-red-50 text-danger text-xs">
                            {a}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-text-secondary">无已知过敏</span>
                      )}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-text-secondary uppercase tracking-wider mb-2">偏好</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedClient.preferences.map((p) => (
                        <span key={p} className="px-2.5 py-1 rounded-full bg-brand/10 text-brand text-xs">
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </SectionCard>

              {/* Service notes */}
              <SectionCard>
                <SectionTitle title="服务记录" />
                <div className="space-y-4">
                  {selectedClient.notes.map((note, idx) => (
                    <div key={idx} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div className="w-2 h-2 rounded-full bg-brand" />
                        {idx < selectedClient.notes.length - 1 && <div className="w-0.5 h-full bg-gray-100 mt-1" />}
                      </div>
                      <div className="pb-4">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono text-text-secondary">{note.date}</span>
                          <span className="text-xs px-2 py-0.5 rounded-full bg-brand/10 text-brand">{note.service}</span>
                        </div>
                        <p className="text-sm text-[#111111] mt-1">{note.content}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </SectionCard>
            </div>
          ) : (
            <SectionCard className="flex flex-col items-center justify-center py-16">
              <Users size={48} className="text-gray-200 mb-4" />
              <p className="text-text-secondary text-sm">请选择一位客户查看详情</p>
            </SectionCard>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  5. Attendance Tab                                                 */
/* ------------------------------------------------------------------ */
function AttendanceManagement() {
  const [clockedIn, setClockedIn] = useState(true);
  const [clockInTime] = useState('08:52');
  const [clockOutTime, setClockOutTime] = useState<string | null>(null);

  const handleClockOut = () => {
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    setClockOutTime(timeStr);
    setClockedIn(false);
  };

  const statusConfig: Record<string, { label: string; color: string }> = {
    normal: { label: '正常', color: 'text-success' },
    late: { label: '迟到', color: 'text-warning' },
    earlyLeave: { label: '早退', color: 'text-orange-500' },
    absent: { label: '缺勤', color: 'text-danger' },
    leave: { label: '请假', color: 'text-gray-400' },
  };

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-6">
      <motion.div variants={staggerItem}>
        <h2 className="font-display text-2xl font-light text-[#111111]">考勤管理</h2>
        <p className="text-sm text-text-secondary mt-1">每日打卡、考勤记录与异常申请</p>
      </motion.div>

      {/* Clock in/out card */}
      <motion.div variants={staggerItem} className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <SectionCard className="md:col-span-1 flex flex-col items-center justify-center text-center">
          <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-4 ${clockedIn ? 'bg-emerald-50' : 'bg-gray-100'}`}>
            <Clock size={36} className={clockedIn ? 'text-success' : 'text-gray-400'} />
          </div>
          <p className="font-display text-lg text-[#111111]">
            {clockedIn ? '工作中' : clockOutTime ? '已下班' : '未打卡'}
          </p>
          <p className="text-sm text-text-secondary mt-1">
            {clockInTime && `上班 ${clockInTime}`}
            {clockOutTime && ` · 下班 ${clockOutTime}`}
          </p>
          <div className="mt-4 flex gap-3">
            <button
              disabled={clockedIn}
              className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
                !clockedIn
                  ? 'bg-success text-white hover:opacity-90'
                  : 'bg-gray-100 text-gray-400 cursor-not-allowed'
              }`}
            >
              上班打卡
            </button>
            <button
              onClick={handleClockOut}
              disabled={!clockedIn}
              className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
                clockedIn
                  ? 'bg-brand text-white hover:opacity-90'
                  : 'bg-gray-100 text-gray-400 cursor-not-allowed'
              }`}
            >
              下班打卡
            </button>
          </div>
        </SectionCard>

        {/* Today's stats */}
        <SectionCard className="md:col-span-2">
          <SectionTitle title="本周考勤概览" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: '正常出勤', value: '3天', color: 'text-success', bg: 'bg-emerald-50' },
              { label: '迟到', value: '2次', color: 'text-warning', bg: 'bg-amber-50' },
              { label: '早退', value: '1次', color: 'text-orange-500', bg: 'bg-orange-50' },
              { label: '请假', value: '0天', color: 'text-gray-500', bg: 'bg-gray-50' },
            ].map((stat) => (
              <div key={stat.label} className={`${stat.bg} rounded-xl p-4 text-center`}>
                <p className={`text-2xl font-mono font-bold ${stat.color}`}>{stat.value}</p>
                <p className="text-xs text-text-secondary mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </SectionCard>
      </motion.div>

      {/* Attendance records table */}
      <motion.div variants={staggerItem}>
        <SectionTitle title="考勤记录" />
        <div className="bg-white rounded-xl shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border-light">
                  <th className="text-left px-6 py-3 text-xs font-medium text-text-secondary uppercase tracking-wider">日期</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-text-secondary uppercase tracking-wider">上班时间</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-text-secondary uppercase tracking-wider">下班时间</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-text-secondary uppercase tracking-wider">打卡地点</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-text-secondary uppercase tracking-wider">状态</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {attendanceRecords.map((record, idx) => (
                  <motion.tr
                    key={record.date}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="hover:bg-gray-50/50 transition-colors"
                  >
                    <td className="px-6 py-4 text-sm font-mono text-[#111111]">{record.date}</td>
                    <td className="px-6 py-4 text-sm text-[#111111]">{record.clockIn}</td>
                    <td className="px-6 py-4 text-sm text-[#111111]">{record.clockOut || '-'}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1 text-sm text-text-secondary">
                        <MapPin size={14} />
                        {record.location}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-sm font-medium ${statusConfig[record.status]?.color || 'text-[#111111]'}`}>
                        {statusConfig[record.status]?.label || record.status}
                      </span>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </motion.div>

      {/* Exception requests */}
      <motion.div variants={staggerItem}>
        <div className="flex items-center justify-between mb-4">
          <SectionTitle title="异常申请" />
          <button className="pill-btn text-xs">
            <FileText size={14} className="mr-1" />
            提交申请
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {exceptionRequests.map((req, idx) => (
            <motion.div
              key={req.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.08 }}
              className="bg-white rounded-xl p-4 shadow-card"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-[#111111]">
                    {req.type === 'leave' ? '请假' : req.type === 'makeupClock' ? '补卡' : '加班'}
                  </span>
                  <span className="text-xs font-mono text-text-secondary">{req.date}</span>
                </div>
                <StatusBadge
                  status={req.status}
                  text={req.status === 'pending' ? '审核中' : req.status === 'approved' ? '已通过' : '已拒绝'}
                />
              </div>
              <p className="text-sm text-text-secondary">{req.reason}</p>
              <p className="text-xs text-text-secondary mt-2">提交于 {req.submittedAt}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  6. Performance & Salary Tab                                       */
/* ------------------------------------------------------------------ */
function PerformanceSalary() {
  const [activeSalaryMonth, setActiveSalaryMonth] = useState(0);
  const activeSalary = salaryRecords[activeSalaryMonth];

  const pieData = [
    { name: '基本工资', value: activeSalary.baseSalary, color: '#e04496' },
    { name: '绩效奖金', value: activeSalary.performanceBonus, color: '#7A8BFF' },
    { name: '提成', value: activeSalary.commission, color: '#4ECDC4' },
  ];

  const chartData = performanceHistory.slice().reverse().map((p) => ({
    month: p.month.slice(5),
    score: p.score,
    revenue: p.revenue / 1000,
    target: p.target / 1000,
  }));

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-6">
      <motion.div variants={staggerItem}>
        <h2 className="font-display text-2xl font-light text-[#111111]">绩效与工资</h2>
        <p className="text-sm text-text-secondary mt-1">查看个人绩效评分和工资明细</p>
      </motion.div>

      {/* Performance score cards */}
      <motion.div variants={staggerItem} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: '本月绩效分',
            value: `${currentPerformance.score}`,
            sub: `等级 ${currentPerformance.grade}`,
            icon: Award,
            gradient: 'from-brand to-brand-light',
          },
          {
            label: '本月服务单数',
            value: `${currentPerformance.serviceCount}`,
            sub: '单',
            icon: ClipboardList,
            gradient: 'from-ai-primary to-ai-teal',
          },
          {
            label: '客户满意度',
            value: `${currentPerformance.customerRating}`,
            sub: '/ 5.0',
            icon: Star,
            gradient: 'from-warning to-brand-yellow',
          },
          {
            label: '本月业绩',
            value: `¥${(currentPerformance.revenue / 10000).toFixed(1)}万`,
            sub: `目标 ¥${(currentPerformance.target / 10000).toFixed(1)}万`,
            icon: TrendingUp,
            gradient: 'from-success to-ai-teal',
          },
        ].map((card) => (
          <SectionCard key={card.label} className="relative overflow-hidden">
            <div className={`absolute top-0 right-0 w-20 h-20 rounded-full bg-gradient-to-br ${card.gradient} opacity-10 -translate-y-4 translate-x-4`} />
            <div className="flex items-center gap-3 mb-3">
              <div className={`p-2 rounded-lg bg-gradient-to-br ${card.gradient} text-white`}>
                <card.icon size={18} />
              </div>
              <span className="text-xs text-text-secondary">{card.label}</span>
            </div>
            <p className="text-3xl font-mono font-bold text-[#111111]">{card.value}</p>
            <p className="text-xs text-text-secondary mt-1">{card.sub}</p>
          </SectionCard>
        ))}
      </motion.div>

      {/* Performance chart */}
      <motion.div variants={staggerItem}>
        <SectionCard>
          <SectionTitle title="绩效趋势" subtitle="近6个月绩效评分与业绩对比" />
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#555555' }} axisLine={{ stroke: '#DDDDDD' }} />
                <YAxis yAxisId="left" tick={{ fontSize: 12, fill: '#555555' }} axisLine={{ stroke: '#DDDDDD' }} domain={[0, 100]} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12, fill: '#555555' }} axisLine={{ stroke: '#DDDDDD' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid #DDDDDD',
                    boxShadow: '0 4px 24px rgba(0,0,0,0.06)',
                  }}
                />
                <Bar yAxisId="left" dataKey="score" fill="#e04496" radius={[4, 4, 0, 0]} name="绩效分数" maxBarSize={32} />
                <Bar yAxisId="right" dataKey="revenue" fill="#7A8BFF" radius={[4, 4, 0, 0]} name="业绩(千元)" maxBarSize={32} />
                <Bar yAxisId="right" dataKey="target" fill="#FDD7FF" radius={[4, 4, 0, 0]} name="目标(千元)" maxBarSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>
      </motion.div>

      {/* Salary section */}
      <motion.div variants={staggerItem} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Salary breakdown */}
        <SectionCard className="lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <SectionTitle title="工资明细" />
            <div className="flex gap-2">
              {salaryRecords.map((s, idx) => (
                <button
                  key={s.month}
                  onClick={() => setActiveSalaryMonth(idx)}
                  className={`px-3 py-1 rounded-full text-xs transition-all ${
                    activeSalaryMonth === idx ? 'bg-brand text-white' : 'bg-gray-100 text-text-secondary hover:bg-gray-200'
                  }`}
                >
                  {s.month}
                </button>
              ))}
            </div>
          </div>

          {/* Pie chart */}
          <div className="flex flex-col sm:flex-row items-center gap-6 mb-6">
            <div className="w-40 h-40">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={70}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) => `¥${value.toLocaleString()}`}
                    contentStyle={{ borderRadius: 8, fontSize: 12 }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 space-y-3">
              {pieData.map((item) => (
                <div key={item.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-sm text-[#111111]">{item.name}</span>
                  </div>
                  <span className="text-sm font-mono font-medium">¥{item.value.toLocaleString()}</span>
                </div>
              ))}
              {activeSalary.deductions > 0 && (
                <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-danger" />
                    <span className="text-sm text-danger">扣款</span>
                  </div>
                  <span className="text-sm font-mono font-medium text-danger">-¥{activeSalary.deductions}</span>
                </div>
              )}
              <div className="flex items-center justify-between pt-2 border-t border-gray-200">
                <span className="font-medium text-[#111111]">实发工资</span>
                <span className="text-xl font-mono font-bold text-brand">¥{activeSalary.total.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Detail rows */}
          <div className="space-y-2">
            {activeSalary.details.map((detail, idx) => (
              <div
                key={idx}
                className={`flex items-center justify-between p-3 rounded-lg ${
                  detail.type === 'income' ? 'bg-gray-50/50' : 'bg-red-50/30'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                    detail.type === 'income' ? 'bg-emerald-50 text-success' : 'bg-red-50 text-danger'
                  }`}>
                    {detail.type === 'income' ? <TrendingUp size={14} /> : <TrendingUp size={14} className="rotate-180" />}
                  </div>
                  <span className="text-sm text-[#111111]">{detail.label}</span>
                </div>
                <span className={`text-sm font-mono font-medium ${detail.type === 'income' ? 'text-[#111111]' : 'text-danger'}`}>
                  {detail.type === 'deduction' ? '' : '+'}{detail.amount > 0 ? '' : '-'}¥{Math.abs(detail.amount).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </SectionCard>

        {/* Salary history */}
        <SectionCard>
          <SectionTitle title="工资发放记录" />
          <div className="space-y-3">
            {salaryRecords.map((record) => (
              <div
                key={record.month}
                className="p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer"
                onClick={() => setActiveSalaryMonth(salaryRecords.indexOf(record))}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-[#111111]">{record.month}</span>
                  <span className="text-lg font-mono font-bold text-brand">¥{record.total.toLocaleString()}</span>
                </div>
                <p className="text-xs text-text-secondary mt-1">发放日期 {record.paidAt}</p>
              </div>
            ))}
          </div>
        </SectionCard>
      </motion.div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  7. Profile Tab                                                    */
/* ------------------------------------------------------------------ */
function ProfileCenter() {
  const [reviews, setReviews] = useState(customerReviews);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  const handleReply = (reviewId: string) => {
    if (!replyText.trim()) return;
    setReviews((prev) =>
      prev.map((r) => (r.id === reviewId ? { ...r, reply: replyText.trim() } : r))
    );
    setReplyingTo(null);
    setReplyText('');
  };

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-6">
      <motion.div variants={staggerItem}>
        <h2 className="font-display text-2xl font-light text-[#111111]">个人中心</h2>
        <p className="text-sm text-text-secondary mt-1">管理个人信息和查看客户评价</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile card */}
        <motion.div variants={staggerItem} className="lg:col-span-1">
          <SectionCard className="text-center">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-brand to-brand-light mx-auto flex items-center justify-center text-white text-2xl font-medium mb-4">
              {beauticianProfile.name[0]}
            </div>
            <h3 className="font-display text-xl font-light text-[#111111]">{beauticianProfile.name}</h3>
            <p className="text-sm text-brand mt-1">{beauticianProfile.title}</p>
            <p className="text-xs text-text-secondary mt-1">工号: {beauticianProfile.employeeId}</p>

            <div className="mt-6 space-y-3 text-left">
              <div className="flex items-center gap-3 text-sm">
                <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center">
                  <UserCircle size={16} className="text-text-secondary" />
                </div>
                <span className="text-text-secondary">{beauticianProfile.phone}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center">
                  <MessageCircle size={16} className="text-text-secondary" />
                </div>
                <span className="text-text-secondary">{beauticianProfile.email}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center">
                  <CalendarDays size={16} className="text-text-secondary" />
                </div>
                <span className="text-text-secondary">入职 {beauticianProfile.joinDate}</span>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-gray-100 text-left">
              <p className="text-xs text-text-secondary uppercase tracking-wider mb-3">专业特长</p>
              <div className="flex flex-wrap gap-2">
                {beauticianProfile.specialty.map((s) => (
                  <span key={s} className="px-3 py-1 rounded-full bg-brand/10 text-brand text-xs">
                    {s}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-4 text-left">
              <p className="text-xs text-text-secondary uppercase tracking-wider mb-3">资质证书</p>
              <div className="space-y-2">
                {beauticianProfile.certificates.map((c) => (
                  <div key={c} className="flex items-center gap-2 text-xs text-[#111111]">
                    <Award size={14} className="text-ai-primary" />
                    {c}
                  </div>
                ))}
              </div>
            </div>

            <button className="w-full mt-6 pill-btn">
              编辑资料
            </button>
          </SectionCard>
        </motion.div>

        {/* Reviews */}
        <motion.div variants={staggerItem} className="lg:col-span-2 space-y-4">
          <SectionTitle title="客户评价" subtitle={`共 ${reviews.length} 条评价`} />
          {reviews.map((review) => (
            <SectionCard key={review.id} className="relative">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand/40 to-brand-light/40 flex items-center justify-center text-brand text-sm font-medium flex-shrink-0">
                  {review.customerName[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-[#111111]">{review.customerName}</span>
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          size={14}
                          className={i < review.rating ? 'text-brand fill-brand' : 'text-gray-200'}
                        />
                      ))}
                    </div>
                    <span className="text-xs text-text-secondary">{review.date}</span>
                  </div>
                  <p className="text-xs text-brand mt-0.5">{review.service}</p>
                  <p className="text-sm text-[#111111] mt-2">{review.content}</p>

                  {/* Reply section */}
                  {review.reply && (
                    <div className="mt-3 p-3 rounded-lg bg-gray-50">
                      <p className="text-xs text-text-secondary mb-1">您的回复:</p>
                      <p className="text-sm text-[#111111]">{review.reply}</p>
                    </div>
                  )}

                  {replyingTo === review.id ? (
                    <div className="mt-3 flex gap-2">
                      <input
                        type="text"
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="输入回复..."
                        className="flex-1 px-3 py-2 rounded-lg border border-border-light text-sm focus:outline-none focus:border-brand"
                        onKeyDown={(e) => e.key === 'Enter' && handleReply(review.id)}
                      />
                      <button
                        onClick={() => handleReply(review.id)}
                        className="px-3 py-2 rounded-lg bg-brand text-white text-sm hover:opacity-90 transition-opacity"
                      >
                        <Send size={16} />
                      </button>
                      <button
                        onClick={() => { setReplyingTo(null); setReplyText(''); }}
                        className="px-3 py-2 rounded-lg bg-gray-100 text-text-secondary text-sm hover:bg-gray-200 transition-colors"
                      >
                        取消
                      </button>
                    </div>
                  ) : !review.reply && (
                    <button
                      onClick={() => setReplyingTo(review.id)}
                      className="mt-3 flex items-center gap-1.5 text-xs text-brand hover:underline"
                    >
                      <MessageCircle size={14} />
                      回复评价
                    </button>
                  )}
                </div>
              </div>
            </SectionCard>
          ))}
        </motion.div>
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Layout                                                       */
/* ------------------------------------------------------------------ */
const sidebarTabs = [
  { key: 'dashboard', label: '今日首页', icon: LayoutDashboard },
  { key: 'schedule', label: '排班管理', icon: CalendarDays },
  { key: 'orders', label: '订单管理', icon: ClipboardList },
  { key: 'clients', label: '客户记录', icon: Users },
  { key: 'attendance', label: '考勤管理', icon: Clock },
  { key: 'performance', label: '绩效与工资', icon: BarChart3 },
  { key: 'profile', label: '个人中心', icon: UserCircle },
];

export default function BeauticianPortal() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const renderContent = useCallback(() => {
    switch (activeTab) {
      case 'dashboard':
        return <TodayDashboard />;
      case 'schedule':
        return <ScheduleManagement />;
      case 'orders':
        return <OrderManagement />;
      case 'clients':
        return <ClientRecords />;
      case 'attendance':
        return <AttendanceManagement />;
      case 'performance':
        return <PerformanceSalary />;
      case 'profile':
        return <ProfileCenter />;
      default:
        return <TodayDashboard />;
    }
  }, [activeTab]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab]);

  return (
    <div className="min-h-[100dvh] bg-white">
      {/* Page header */}
      <div className="relative w-full bg-off-white" style={{ minHeight: '35vh', paddingTop: 72 + 40 }}>
        <div className="mx-auto px-6 text-center" style={{ maxWidth: 1200 }}>
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="section-pill text-text-secondary mb-4 inline-block"
          >
            美容师工作台
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="font-display text-4xl md:text-5xl font-light text-[#111111] mb-4"
          >
            美容师的专业助手
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="text-lg text-text-secondary max-w-2xl mx-auto"
          >
            排班管理、订单承接、客户备注、考勤绩效——一站式工作台
          </motion.p>
        </div>
      </div>

      {/* Main content area */}
      <div className="mx-auto px-6 py-12" style={{ maxWidth: 1200 }}>
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Navigation - Desktop */}
          <motion.aside
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="hidden lg:block w-64 flex-shrink-0"
          >
            <div className="sticky top-24 bg-white rounded-xl shadow-card p-4">
              <nav className="space-y-1">
                {sidebarTabs.map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                      activeTab === tab.key
                        ? 'bg-brand/10 text-brand'
                        : 'text-text-secondary hover:bg-gray-50 hover:text-[#111111]'
                    }`}
                  >
                    <tab.icon size={18} />
                    {tab.label}
                    {tab.key === 'orders' && (
                      <span className="ml-auto bg-brand text-white text-[10px] px-1.5 py-0.5 rounded-full">
                        2
                      </span>
                    )}
                  </button>
                ))}
              </nav>
            </div>
          </motion.aside>

          {/* Mobile tab bar */}
          <div className="lg:hidden">
            <div className="flex gap-2 overflow-x-auto pb-2 -mx-2 px-2 scrollbar-hide">
              {sidebarTabs.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm whitespace-nowrap transition-all flex-shrink-0 ${
                    activeTab === tab.key
                      ? 'bg-brand text-white'
                      : 'bg-gray-100 text-text-secondary'
                  }`}
                >
                  <tab.icon size={16} />
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          <main className="flex-1 min-w-0">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                {renderContent()}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>
    </div>
  );
}
