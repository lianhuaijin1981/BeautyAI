import { useState, useMemo, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  BarChart3, Users, Sparkles, FolderOpen, ShoppingCart,
  Gift, TrendingUp, Settings, ChevronLeft, ChevronRight,
  Calendar, DollarSign, UserPlus, Search, Plus, Edit2,
  Trash2, X, Check, ChevronDown, Download, Filter,
  Clock, Star, AlertTriangle, CheckCircle, MoreHorizontal,
  Package, Percent, Tag, Bell, Shield, Award, Activity,
  Zap, PieChart, BarChart, ArrowUpRight, ArrowDownRight,
  Eye, FileText, MessageCircle, XCircle, RotateCcw, Target,
  type LucideIcon,
} from "lucide-react"
import {
  AreaChart, Area, BarChart as ReBarChart, Bar,
  PieChart as RePieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from "recharts"
import { cn } from "@/lib/utils"
import {
  sidebarNavItems,
  kpiData,
  topProjectsData,
  bookingTrendData,
  revenueByCategoryData,
  customersData,
  customerFeedbacks,
  satisfactionSurveys,
  beauticiansData,
  attendanceRecords,
  scheduleChanges,
  payrollRecords,
  projectsData,
  projectCategories,
  ordersData,
  verificationRecords,
  activitiesData,
  couponsData,
  trafficAnalysisData,
  revenueAnalysisData,
  efficiencyData,
  hourlyTrafficData,
  customerSourceData,
  systemSettings,
  type Customer,
  type CustomerTag,
  type Beautician,
  type BeauticianStatus,
  type Project,
  type ProjectStatus,
  type Order,
  type OrderStatus,
} from "@/data/adminData"

/* ==========================================================
   Icon Map
   ========================================================== */
const iconMap: Record<string, LucideIcon> = {
  BarChart3, Users, Sparkles, FolderOpen, ShoppingCart,
  Gift, TrendingUp, Settings, Calendar, DollarSign, UserPlus,
  Search, Plus, Edit2, Trash2, X, Check, ChevronDown, Download,
  Filter, Clock, Star, AlertTriangle, CheckCircle, MoreHorizontal,
  Package, Percent, Tag, Bell, Shield, Award, Activity, Zap,
  PieChart, BarChart, ArrowUpRight, ArrowDownRight, Eye, FileText,
  MessageCircle, XCircle, RotateCcw, Target,
}

function getIcon(name: string, size = 18, className = "") {
  const Icon = iconMap[name]
  return Icon ? <Icon size={size} className={className} /> : null
}

/* ==========================================================
   Animation Helpers
   ========================================================== */
const fadeInUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, ease: "easeOut" as const },
}

const staggerContainer = {
  animate: { transition: { staggerChildren: 0.06 } },
}

const staggerItem = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
}

/* ==========================================================
   Sidebar
   ========================================================== */
function Sidebar({
  activeModule,
  onModuleChange,
  collapsed,
  onToggle,
}: {
  activeModule: string
  onModuleChange: (id: string) => void
  collapsed: boolean
  onToggle: () => void
}) {
  return (
    <aside
      className="fixed left-0 top-[72px] bottom-0 z-40 flex flex-col transition-all duration-300"
      style={{
        width: collapsed ? 72 : 240,
        background: "linear-gradient(180deg, #222842, #1E1B2E)",
      }}
    >
      <div className="flex items-center justify-end p-3">
        <button
          onClick={onToggle}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-white/60 hover:bg-white/10 hover:text-white transition-colors"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>
      <nav className="flex-1 space-y-1 px-2">
        {sidebarNavItems.map((item) => {
          const isActive = activeModule === item.id
          return (
            <button
              key={item.id}
              onClick={() => onModuleChange(item.id)}
              className={cn(
                "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                isActive
                  ? "bg-[#7A8BFF]/20 text-[#7A8BFF]"
                  : "text-white/60 hover:bg-white/10 hover:text-white"
              )}
              title={collapsed ? item.label : undefined}
            >
              {getIcon(item.icon, 18)}
              {!collapsed && <span>{item.label}</span>}
            </button>
          )
        })}
      </nav>
      <div className="p-4">
        <div
          className={cn(
            "flex items-center gap-2 rounded-xl px-3 py-2",
            collapsed ? "justify-center" : ""
          )}
          style={{ background: "rgba(255,255,255,0.06)" }}
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#7A8BFF]/20 text-[#7A8BFF]">
            <Shield size={14} />
          </div>
          {!collapsed && (
            <div className="text-left">
              <p className="text-xs font-medium text-white">管理员</p>
              <p className="text-[10px] text-white/40">超级管理员</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  )
}

/* ==========================================================
   Card Components
   ========================================================== */
function KpiCard({
  label,
  value,
  change,
  changeLabel,
  icon,
}: {
  label: string
  value: string | number
  change: number
  changeLabel: string
  icon: string
}) {
  const isPositive = change >= 0
  return (
    <motion.div
      variants={staggerItem}
      className="rounded-xl bg-white p-5 shadow-card"
    >
      <div className="flex items-start justify-between">
        <div className="space-y-3">
          <p className="text-xs font-medium text-[#555555]">{label}</p>
          <p className="text-2xl font-bold text-[#111111]">{value}</p>
          <div className="flex items-center gap-1.5">
            {isPositive ? (
              <ArrowUpRight size={14} className="text-success" />
            ) : (
              <ArrowDownRight size={14} className="text-danger" />
            )}
            <span
              className={cn(
                "text-xs font-medium",
                isPositive ? "text-success" : "text-danger"
              )}
            >
              {isPositive ? "+" : ""}
              {change}%
            </span>
            <span className="text-[10px] text-[#999999]">{changeLabel}</span>
          </div>
        </div>
        <div
          className="flex h-10 w-10 items-center justify-center rounded-xl"
          style={{ background: "linear-gradient(135deg, #e04496, #7A8BFF)" }}
        >
          {getIcon(icon, 18, "text-white")}
        </div>
      </div>
    </motion.div>
  )
}

function SectionHeader({
  label,
  title,
  subtitle,
}: {
  label: string
  title: string
  subtitle?: string
}) {
  return (
    <motion.div {...fadeInUp} className="mb-8">
      <span className="section-pill">{label}</span>
      <h2 className="mt-4 font-display text-3xl font-light text-[#111111]">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-2 text-sm text-[#555555]">{subtitle}</p>
      )}
    </motion.div>
  )
}

/* ==========================================================
   Reusable Components
   ========================================================== */
function StatusBadge({
  status,
}: {
  status: string
}) {
  const styles: Record<string, string> = {
    // Order statuses
    pending: "bg-warning/10 text-warning border-warning/20",
    confirmed: "bg-[#7A8BFF]/10 text-[#7A8BFF] border-[#7A8BFF]/20",
    verified: "bg-success/10 text-success border-success/20",
    cancelled: "bg-[#DDDDDD]/30 text-[#999999] border-[#DDDDDD]/50",
    exception: "bg-danger/10 text-danger border-danger/20",
    // Customer tags
    new: "bg-[#AAE8FF]/20 text-[#00B4FF] border-[#AAE8FF]/30",
    vip: "bg-[#FDD7FF]/30 text-[#e04496] border-[#FDD7FF]/40",
    frequent: "bg-success/10 text-success border-success/20",
    dormant: "bg-warning/10 text-warning border-warning/20",
    // Beautician
    active: "bg-success/10 text-success border-success/20",
    leave: "bg-warning/10 text-warning border-warning/20",
    resigned: "bg-[#DDDDDD]/30 text-[#999999] border-[#DDDDDD]/50",
    // Project
    on: "bg-success/10 text-success border-success/20",
    off: "bg-[#DDDDDD]/30 text-[#999999] border-[#DDDDDD]/50",
    // Activity
    upcoming: "bg-[#AAE8FF]/20 text-[#00B4FF] border-[#AAE8FF]/30",
    ended: "bg-[#DDDDDD]/30 text-[#999999] border-[#DDDDDD]/50",
    // Coupon
    expired: "bg-[#DDDDDD]/30 text-[#999999] border-[#DDDDDD]/50",
    disabled: "bg-[#DDDDDD]/30 text-[#999999] border-[#DDDDDD]/50",
    // Survey
    draft: "bg-[#AAE8FF]/20 text-[#00B4FF] border-[#AAE8FF]/30",
    closed: "bg-[#DDDDDD]/30 text-[#999999] border-[#DDDDDD]/50",
  }
  const labels: Record<string, string> = {
    pending: "待确认",
    confirmed: "已确认",
    verified: "已核销",
    cancelled: "已取消",
    exception: "异常",
    new: "新客",
    vip: "VIP",
    frequent: "高频",
    dormant: "沉睡",
    active: "在职",
    leave: "休假",
    resigned: "离职",
    on: "上架",
    off: "下架",
    upcoming: "未开始",
    ended: "已结束",
    expired: "已过期",
    disabled: "已禁用",
    draft: "草稿",
    closed: "已关闭",
  }
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium",
        styles[status] || "bg-gray-100 text-gray-600"
      )}
    >
      {labels[status] || status}
    </span>
  )
}

function ActionButton({
  onClick,
  icon,
  label,
  variant = "primary",
  size = "sm",
}: {
  onClick: () => void
  icon?: string
  label: string
  variant?: "primary" | "secondary" | "danger" | "ghost"
  size?: "sm" | "md"
}) {
  const variants = {
    primary: "bg-[#e04496] text-white hover:bg-[#c93a82]",
    secondary: "bg-[#F5F5F0] text-[#111111] hover:bg-[#e8e8e0]",
    danger: "bg-danger/10 text-danger hover:bg-danger/20",
    ghost: "text-[#555555] hover:bg-[#F5F5F0]",
  }
  return (
    <button
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg font-medium transition-colors",
        size === "sm" ? "px-3 py-1.5 text-xs" : "px-4 py-2 text-sm",
        variants[variant]
      )}
    >
      {icon && getIcon(icon, 14)}
      {label}
    </button>
  )
}

function Modal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
}) {
  if (!open) return null
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ duration: 0.2 }}
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-card-hover"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-[#111111]">{title}</h3>
              <button
                onClick={onClose}
                className="rounded-lg p-1.5 text-[#999999] hover:bg-[#F5F5F0] hover:text-[#111111] transition-colors"
              >
                <X size={18} />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ==========================================================
   Dashboard Module
   ========================================================== */
function DashboardModule() {
  const [dateFilter, setDateFilter] = useState("week")

  return (
    <div>
      <SectionHeader
        label="数据仪表盘"
        title="实时掌控经营动态"
        subtitle="核心数据一目了然，支持数据筛选和报表导出。"
      />

      {/* KPI Cards */}
      <motion.div
        variants={staggerContainer}
        initial="initial"
        animate="animate"
        className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {kpiData.map((kpi) => (
          <KpiCard key={kpi.label} {...kpi} />
        ))}
      </motion.div>

      {/* Filters */}
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="flex rounded-lg border border-[#DDDDDD] bg-white p-1">
          {["today", "week", "month", "quarter"].map((f) => (
            <button
              key={f}
              onClick={() => setDateFilter(f)}
              className={cn(
                "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                dateFilter === f
                  ? "bg-[#e04496] text-white"
                  : "text-[#555555] hover:text-[#111111]"
              )}
            >
              {f === "today" && "今日"}
              {f === "week" && "本周"}
              {f === "month" && "本月"}
              {f === "quarter" && "本季"}
            </button>
          ))}
        </div>
        <div className="flex-1" />
        <ActionButton
          onClick={() => {}}
          icon="Download"
          label="导出报表"
          variant="secondary"
        />
      </div>

      {/* Charts Row */}
      <div className="mb-8 grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Booking Trend */}
        <motion.div
          {...fadeInUp}
          className="col-span-2 rounded-xl bg-white p-6 shadow-card"
        >
          <h3 className="mb-4 text-sm font-semibold text-[#111111]">预约趋势</h3>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={bookingTrendData}>
              <defs>
                <linearGradient id="colorBooking" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#e04496" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#e04496" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorCustomer" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7A8BFF" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#7A8BFF" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 12, fill: "#999" }} />
              <YAxis tick={{ fontSize: 12, fill: "#999" }} />
              <Tooltip
                contentStyle={{
                  borderRadius: 12,
                  border: "1px solid #eee",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Area
                type="monotone"
                dataKey="bookings"
                name="预约量"
                stroke="#e04496"
                strokeWidth={2}
                fill="url(#colorBooking)"
              />
              <Area
                type="monotone"
                dataKey="customers"
                name="客户数"
                stroke="#7A8BFF"
                strokeWidth={2}
                fill="url(#colorCustomer)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Revenue Pie */}
        <motion.div {...fadeInUp} className="rounded-xl bg-white p-6 shadow-card">
          <h3 className="mb-4 text-sm font-semibold text-[#111111]">
            项目营收占比
          </h3>
          <ResponsiveContainer width="100%" height={240}>
            <RePieChart>
              <Pie
                data={revenueByCategoryData}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={90}
                dataKey="value"
                strokeWidth={0}
              >
                {revenueByCategoryData.map((entry, idx) => (
                  <Cell key={idx} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(val: number) => [`¥${val.toLocaleString()}`, ""]}
                contentStyle={{
                  borderRadius: 12,
                  border: "1px solid #eee",
                  fontSize: 12,
                }}
              />
              <Legend
                wrapperStyle={{ fontSize: 11 }}
                formatter={(value: string) => (
                  <span style={{ color: "#555" }}>{value}</span>
                )}
              />
            </RePieChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Top 5 Projects */}
      <motion.div
        {...fadeInUp}
        className="rounded-xl bg-white p-6 shadow-card"
      >
        <h3 className="mb-5 text-sm font-semibold text-[#111111]">热门项目 TOP5</h3>
        <div className="space-y-3">
          {topProjectsData.map((p, i) => (
            <div
              key={i}
              className="flex items-center gap-4 rounded-lg bg-[#FAFAFA] px-4 py-3"
            >
              <span
                className={cn(
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold",
                  i === 0
                    ? "bg-[#FFB347]/20 text-[#FFB347]"
                    : i === 1
                    ? "bg-[#CCCCCC]/30 text-[#999999]"
                    : i === 2
                    ? "bg-[#CD7F32]/20 text-[#CD7F32]"
                    : "bg-[#F5F5F0] text-[#999999]"
                )}
              >
                {p.rank}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[#111111] truncate">
                  {p.name}
                </p>
                <p className="text-xs text-[#999999]">{p.category}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-[#111111]">
                  ¥{p.revenue.toLocaleString()}
                </p>
                <p className="text-xs text-[#999999]">{p.bookings} 次预约</p>
              </div>
              <div className="flex items-center gap-1">
                {p.trend >= 0 ? (
                  <ArrowUpRight size={12} className="text-success" />
                ) : (
                  <ArrowDownRight size={12} className="text-danger" />
                )}
                <span
                  className={cn(
                    "text-xs font-medium",
                    p.trend >= 0 ? "text-success" : "text-danger"
                  )}
                >
                  {p.trend > 0 ? "+" : ""}
                  {p.trend}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}

/* ==========================================================
   Customer Management Module
   ========================================================== */
function CustomerManagementModule() {
  const [customers, setCustomers] = useState<Customer[]>(customersData)
  const [search, setSearch] = useState("")
  const [tagFilter, setTagFilter] = useState<CustomerTag | "all">("all")
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [activeTab, setActiveTab] = useState<"list" | "feedback" | "surveys">("list")

  const filtered = useMemo(() => {
    return customers.filter((c) => {
      const matchSearch =
        !search ||
        c.name.includes(search) ||
        c.phone.includes(search) ||
        c.id.toLowerCase().includes(search.toLowerCase())
      const matchTag = tagFilter === "all" || c.tags.includes(tagFilter)
      return matchSearch && matchTag
    })
  }, [customers, search, tagFilter])

  const handleDelete = (id: string) => {
    setCustomers((prev) => prev.filter((c) => c.id !== id))
  }

  const handleSave = (customer: Customer) => {
    setCustomers((prev) => {
      const idx = prev.findIndex((c) => c.id === customer.id)
      if (idx >= 0) {
        const next = [...prev]
        next[idx] = customer
        return next
      }
      return [...prev, { ...customer, id: `C${String(prev.length + 1).padStart(3, "0")}` }]
    })
    setShowForm(false)
    setEditingCustomer(null)
  }

  const tagLabels: { value: CustomerTag; label: string }[] = [
    { value: "new", label: "新客" },
    { value: "vip", label: "VIP" },
    { value: "frequent", label: "高频" },
    { value: "dormant", label: "沉睡" },
  ]

  return (
    <div>
      <SectionHeader
        label="客户管理"
        title="精细化客户运营"
        subtitle="客户信息、标签、反馈与满意度一站式管理。"
      />

      {/* Tabs */}
      <div className="mb-6 flex gap-1 rounded-xl border border-[#DDDDDD] bg-white p-1 w-fit">
        {[
          { key: "list" as const, label: "客户列表" },
          { key: "feedback" as const, label: "客户反馈" },
          { key: "surveys" as const, label: "满意度调查" },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key)}
            className={cn(
              "rounded-lg px-4 py-2 text-sm font-medium transition-colors",
              activeTab === t.key
                ? "bg-[#e04496] text-white"
                : "text-[#555555] hover:text-[#111111]"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === "list" && (
        <motion.div {...fadeInUp}>
          {/* Toolbar */}
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <div className="relative flex-1 max-w-xs">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#999999]"
              />
              <input
                type="text"
                placeholder="搜索姓名/手机/编号"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-lg border border-[#DDDDDD] bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-[#e04496] focus:ring-1 focus:ring-[#e04496]/20"
              />
            </div>
            <div className="flex gap-1">
              <button
                onClick={() => setTagFilter("all")}
                className={cn(
                  "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                  tagFilter === "all"
                    ? "bg-[#222842] text-white"
                    : "bg-[#F5F5F0] text-[#555555] hover:bg-[#e8e8e0]"
                )}
              >
                全部
              </button>
              {tagLabels.map((t) => (
                <button
                  key={t.value}
                  onClick={() => setTagFilter(t.value)}
                  className={cn(
                    "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                    tagFilter === t.value
                      ? "bg-[#e04496] text-white"
                      : "bg-[#F5F5F0] text-[#555555] hover:bg-[#e8e8e0]"
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div className="flex-1" />
            <ActionButton
              onClick={() => {
                setEditingCustomer(null)
                setShowForm(true)
              }}
              icon="Plus"
              label="新增客户"
              variant="primary"
            />
          </div>

          {/* Table */}
          <div className="rounded-xl border border-[#EEEEEE] bg-white overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-[#FAFAFA] text-left text-xs text-[#555555]">
                    <th className="px-4 py-3 font-medium">编号</th>
                    <th className="px-4 py-3 font-medium">姓名</th>
                    <th className="px-4 py-3 font-medium">标签</th>
                    <th className="px-4 py-3 font-medium">消费总额</th>
                    <th className="px-4 py-3 font-medium">到店次数</th>
                    <th className="px-4 py-3 font-medium">最近到店</th>
                    <th className="px-4 py-3 font-medium">满意度</th>
                    <th className="px-4 py-3 font-medium text-right">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F0F0]">
                  {filtered.map((c) => (
                    <tr
                      key={c.id}
                      className="hover:bg-[#FAFAFA] transition-colors"
                    >
                      <td className="px-4 py-3 text-[#999999]">{c.id}</td>
                      <td className="px-4 py-3 font-medium text-[#111111]">
                        {c.name}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1 flex-wrap">
                          {c.tags.map((t) => (
                            <StatusBadge key={t} status={t} />
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-medium text-[#111111]">
                        ¥{c.totalSpent.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-[#555555]">
                        {c.totalVisits} 次
                      </td>
                      <td className="px-4 py-3 text-[#555555]">{c.lastVisit}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              size={12}
                              className={
                                i < c.satisfaction
                                  ? "fill-[#FFB347] text-[#FFB347]"
                                  : "text-[#DDDDDD]"
                              }
                            />
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => {
                              setEditingCustomer(c)
                              setShowForm(true)
                            }}
                            className="rounded-md p-1.5 text-[#7A8BFF] hover:bg-[#7A8BFF]/10 transition-colors"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            onClick={() => handleDelete(c.id)}
                            className="rounded-md p-1.5 text-danger hover:bg-danger/10 transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filtered.length === 0 && (
              <div className="py-12 text-center text-sm text-[#999999]">
                没有找到匹配的客户
              </div>
            )}
          </div>
        </motion.div>
      )}

      {activeTab === "feedback" && (
        <motion.div {...fadeInUp} className="space-y-3">
          {customerFeedbacks.map((f) => (
            <div
              key={f.id}
              className="rounded-xl bg-white p-5 shadow-card"
            >
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-[#111111]">
                    {f.customerName}
                  </span>
                  <StatusBadge status={f.type} />
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        size={12}
                        className={
                          i < f.rating
                            ? "fill-[#FFB347] text-[#FFB347]"
                            : "text-[#DDDDDD]"
                        }
                      />
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#999999]">{f.date}</span>
                  <StatusBadge status={f.status} />
                </div>
              </div>
              <p className="text-sm text-[#555555]">{f.content}</p>
            </div>
          ))}
        </motion.div>
      )}

      {activeTab === "surveys" && (
        <motion.div {...fadeInUp} className="rounded-xl border border-[#EEEEEE] bg-white overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#FAFAFA] text-left text-xs text-[#555555]">
                <th className="px-4 py-3 font-medium">问卷标题</th>
                <th className="px-4 py-3 font-medium">题目数</th>
                <th className="px-4 py-3 font-medium">回收量</th>
                <th className="px-4 py-3 font-medium">平均分</th>
                <th className="px-4 py-3 font-medium">状态</th>
                <th className="px-4 py-3 font-medium">截止时间</th>
                <th className="px-4 py-3 font-medium text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F0F0]">
              {satisfactionSurveys.map((s) => (
                <tr
                  key={s.id}
                  className="hover:bg-[#FAFAFA] transition-colors"
                >
                  <td className="px-4 py-3 font-medium text-[#111111]">
                    {s.title}
                  </td>
                  <td className="px-4 py-3 text-[#555555]">{s.questions}</td>
                  <td className="px-4 py-3 text-[#555555]">{s.responses}</td>
                  <td className="px-4 py-3">
                    {s.avgScore > 0 ? (
                      <span className="flex items-center gap-1">
                        <Star
                          size={12}
                          className="fill-[#FFB347] text-[#FFB347]"
                        />
                        <span className="font-medium text-[#111111]">
                          {s.avgScore}
                        </span>
                      </span>
                    ) : (
                      "--"
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={s.status} />
                  </td>
                  <td className="px-4 py-3 text-[#555555]">{s.endDate}</td>
                  <td className="px-4 py-3 text-right">
                    <button className="rounded-md p-1.5 text-[#7A8BFF] hover:bg-[#7A8BFF]/10 transition-colors">
                      <Eye size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>
      )}

      {/* Customer Form Modal */}
      <CustomerFormModal
        open={showForm}
        onClose={() => {
          setShowForm(false)
          setEditingCustomer(null)
        }}
        customer={editingCustomer}
        onSave={handleSave}
      />
    </div>
  )
}

function CustomerFormModal({
  open,
  onClose,
  customer,
  onSave,
}: {
  open: boolean
  onClose: () => void
  customer: Customer | null
  onSave: (c: Customer) => void
}) {
  const [form, setForm] = useState<Partial<Customer>>({})

  const resetForm = useCallback(() => {
    setForm(
      customer || {
        name: "",
        phone: "",
        gender: "女",
        age: 30,
        tags: [],
        totalSpent: 0,
        totalVisits: 0,
        lastVisit: new Date().toISOString().split("T")[0],
        satisfaction: 5,
        note: "",
      }
    )
  }, [customer])

  useState(() => {
    if (open) resetForm()
  })

  // Reset when open changes
  const [prevOpen, setPrevOpen] = useState(open)
  if (open !== prevOpen) {
    setPrevOpen(open)
    if (open) resetForm()
  }

  const toggleTag = (tag: CustomerTag) => {
    const current = (form.tags || []) as CustomerTag[]
    if (current.includes(tag)) {
      setForm({ ...form, tags: current.filter((t) => t !== tag) })
    } else {
      setForm({ ...form, tags: [...current, tag] })
    }
  }

  const handleSubmit = () => {
    if (!form.name || !form.phone) return
    onSave({
      ...(customer || {
        id: "",
        name: "",
        phone: "",
        gender: "女",
        age: 30,
        tags: [],
        totalSpent: 0,
        totalVisits: 0,
        lastVisit: "",
      }),
      ...form,
    } as Customer)
  }

  return (
    <Modal open={open} onClose={onClose} title={customer ? "编辑客户" : "新增客户"}>
      <div className="space-y-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-[#555555]">
            姓名
          </label>
          <input
            value={form.name || ""}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-lg border border-[#DDDDDD] bg-white py-2 px-3 text-sm outline-none focus:border-[#e04496]"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#555555]">
              手机号
            </label>
            <input
              value={form.phone || ""}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full rounded-lg border border-[#DDDDDD] bg-white py-2 px-3 text-sm outline-none focus:border-[#e04496]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#555555]">
              年龄
            </label>
            <input
              type="number"
              value={form.age || ""}
              onChange={(e) =>
                setForm({ ...form, age: parseInt(e.target.value) || 0 })
              }
              className="w-full rounded-lg border border-[#DDDDDD] bg-white py-2 px-3 text-sm outline-none focus:border-[#e04496]"
            />
          </div>
        </div>
        <div>
          <label className="mb-2 block text-xs font-medium text-[#555555]">
            客户标签
          </label>
          <div className="flex gap-2 flex-wrap">
            {(["new", "vip", "frequent", "dormant"] as CustomerTag[]).map(
              (tag) => {
                const selected = ((form.tags || []) as string[]).includes(tag)
                return (
                  <button
                    key={tag}
                    onClick={() => toggleTag(tag)}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                      selected
                        ? "border-[#e04496] bg-[#e04496] text-white"
                        : "border-[#DDDDDD] text-[#555555] hover:border-[#e04496]"
                    )}
                  >
                    {tag === "new" && "新客"}
                    {tag === "vip" && "VIP"}
                    {tag === "frequent" && "高频"}
                    {tag === "dormant" && "沉睡"}
                  </button>
                )
              }
            )}
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-[#555555]">
            备注
          </label>
          <textarea
            value={form.note || ""}
            onChange={(e) => setForm({ ...form, note: e.target.value })}
            rows={2}
            className="w-full rounded-lg border border-[#DDDDDD] bg-white py-2 px-3 text-sm outline-none focus:border-[#e04496] resize-none"
          />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <ActionButton onClick={onClose} label="取消" variant="ghost" />
          <ActionButton onClick={handleSubmit} label="保存" variant="primary" />
        </div>
      </div>
    </Modal>
  )
}

/* ==========================================================
   Beautician Management Module
   ========================================================== */
function BeauticianManagementModule() {
  const [activeTab, setActiveTab] = useState<"staff" | "attendance" | "schedule" | "payroll">("staff")
  const [staff, setStaff] = useState<Beautician[]>(beauticiansData)
  const [showForm, setShowForm] = useState(false)
  const [editingStaff, setEditingStaff] = useState<Beautician | null>(null)
  const [search, setSearch] = useState("")

  const filtered = useMemo(() => {
    return staff.filter(
      (s) =>
        !search ||
        s.name.includes(search) ||
        s.phone.includes(search) ||
        s.id.toLowerCase().includes(search.toLowerCase())
    )
  }, [staff, search])

  const handleDelete = (id: string) => {
    setStaff((prev) => prev.filter((s) => s.id !== id))
  }

  const handleSave = (b: Beautician) => {
    setStaff((prev) => {
      const idx = prev.findIndex((s) => s.id === b.id)
      if (idx >= 0) {
        const next = [...prev]
        next[idx] = b
        return next
      }
      return [...prev, { ...b, id: `B${String(prev.length + 1).padStart(3, "0")}` }]
    })
    setShowForm(false)
    setEditingStaff(null)
  }

  return (
    <div>
      <SectionHeader
        label="美容师管理"
        title="美容师全生命周期管理"
        subtitle="人员信息、排班、考勤、绩效一体化管理。"
      />

      <div className="mb-6 flex gap-1 rounded-xl border border-[#DDDDDD] bg-white p-1 w-fit">
        {[
          { key: "staff" as const, label: "人员列表", icon: "Users" },
          { key: "attendance" as const, label: "考勤记录", icon: "Clock" },
          { key: "schedule" as const, label: "排班审批", icon: "Calendar" },
          { key: "payroll" as const, label: "工资核算", icon: "DollarSign" },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key)}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium transition-colors",
              activeTab === t.key
                ? "bg-[#e04496] text-white"
                : "text-[#555555] hover:text-[#111111]"
            )}
          >
            {getIcon(t.icon, 14)}
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === "staff" && (
        <motion.div {...fadeInUp}>
          <div className="mb-4 flex items-center gap-3">
            <div className="relative flex-1 max-w-xs">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#999999]"
              />
              <input
                type="text"
                placeholder="搜索姓名/手机"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-lg border border-[#DDDDDD] bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-[#e04496]"
              />
            </div>
            <div className="flex-1" />
            <ActionButton
              onClick={() => {
                setEditingStaff(null)
                setShowForm(true)
              }}
              icon="Plus"
              label="新增美容师"
              variant="primary"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((b) => (
              <motion.div
                key={b.id}
                variants={staggerItem}
                className="rounded-xl bg-white p-5 shadow-card"
              >
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#e04496] to-[#7A8BFF] text-white font-medium text-sm">
                      {b.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#111111]">
                        {b.name}
                      </p>
                      <p className="text-xs text-[#999999]">{b.position}</p>
                    </div>
                  </div>
                  <StatusBadge status={b.status} />
                </div>
                <div className="mb-4 grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <p className="text-[#999999]">本月预约</p>
                    <p className="font-semibold text-[#111111]">
                      {b.monthlyBookings} 单
                    </p>
                  </div>
                  <div>
                    <p className="text-[#999999]">本月业绩</p>
                    <p className="font-semibold text-[#111111]">
                      ¥{b.monthlyRevenue.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#999999]">评分</p>
                    <p className="flex items-center gap-1 font-semibold text-[#111111]">
                      <Star
                        size={10}
                        className="fill-[#FFB347] text-[#FFB347]"
                      />
                      {b.rating}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#999999]">入职日期</p>
                    <p className="font-semibold text-[#111111]">{b.joinDate}</p>
                  </div>
                </div>
                <div className="mb-4 flex flex-wrap gap-1">
                  {b.specialty.map((s) => (
                    <span
                      key={s}
                      className="rounded-full bg-[#F5F5F0] px-2 py-0.5 text-[10px] text-[#555555]"
                    >
                      {s}
                    </span>
                  ))}
                </div>
                <div className="flex items-center justify-end gap-1 border-t border-[#F0F0F0] pt-3">
                  <button
                    onClick={() => {
                      setEditingStaff(b)
                      setShowForm(true)
                    }}
                    className="rounded-md p-1.5 text-[#7A8BFF] hover:bg-[#7A8BFF]/10 transition-colors"
                  >
                    <Edit2 size={14} />
                  </button>
                  <button
                    onClick={() => handleDelete(b.id)}
                    className="rounded-md p-1.5 text-danger hover:bg-danger/10 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {activeTab === "attendance" && (
        <motion.div {...fadeInUp}>
          <div className="rounded-xl border border-[#EEEEEE] bg-white overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#FAFAFA] text-left text-xs text-[#555555]">
                  <th className="px-4 py-3 font-medium">美容师</th>
                  <th className="px-4 py-3 font-medium">日期</th>
                  <th className="px-4 py-3 font-medium">签到</th>
                  <th className="px-4 py-3 font-medium">签退</th>
                  <th className="px-4 py-3 font-medium">状态</th>
                  <th className="px-4 py-3 font-medium">备注</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F0F0]">
                {attendanceRecords.map((r) => (
                  <tr
                    key={r.id}
                    className="hover:bg-[#FAFAFA] transition-colors"
                  >
                    <td className="px-4 py-3 font-medium text-[#111111]">
                      {r.beauticianName}
                    </td>
                    <td className="px-4 py-3 text-[#555555]">{r.date}</td>
                    <td className="px-4 py-3 text-[#555555]">{r.checkIn}</td>
                    <td className="px-4 py-3 text-[#555555]">{r.checkOut}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={r.status} />
                    </td>
                    <td className="px-4 py-3 text-[#999999]">{r.note || "--"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {activeTab === "schedule" && (
        <motion.div {...fadeInUp} className="space-y-3">
          {scheduleChanges.map((sc) => (
            <div
              key={sc.id}
              className="rounded-xl bg-white p-5 shadow-card"
            >
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-[#111111]">
                    {sc.beauticianName}
                  </span>
                  <span className="text-xs text-[#999999]">
                    {sc.originalDate} {sc.originalShift} → {sc.newDate}{" "}
                    {sc.newShift}
                  </span>
                </div>
                <StatusBadge status={sc.status} />
              </div>
              <p className="mb-3 text-sm text-[#555555]">{sc.reason}</p>
              {sc.status === "pending" && (
                <div className="flex gap-2">
                  <ActionButton
                    onClick={() => {}}
                    icon="Check"
                    label="同意"
                    variant="primary"
                  />
                  <ActionButton
                    onClick={() => {}}
                    icon="X"
                    label="拒绝"
                    variant="danger"
                  />
                </div>
              )}
            </div>
          ))}
        </motion.div>
      )}

      {activeTab === "payroll" && (
        <motion.div {...fadeInUp}>
          <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-white p-4 shadow-card">
              <p className="text-xs text-[#999999]">本月工资总额</p>
              <p className="mt-1 text-xl font-bold text-[#111111]">
                ¥
                {payrollRecords
                  .reduce((s, p) => s + p.total, 0)
                  .toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl bg-white p-4 shadow-card">
              <p className="text-xs text-[#999999]">已确认</p>
              <p className="mt-1 text-xl font-bold text-success">
                ¥
                {payrollRecords
                  .filter((p) => p.status === "confirmed")
                  .reduce((s, p) => s + p.total, 0)
                  .toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl bg-white p-4 shadow-card">
              <p className="text-xs text-[#999999]">已发放</p>
              <p className="mt-1 text-xl font-bold text-[#7A8BFF]">
                ¥
                {payrollRecords
                  .filter((p) => p.status === "paid")
                  .reduce((s, p) => s + p.total, 0)
                  .toLocaleString()}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#EEEEEE] bg-white overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#FAFAFA] text-left text-xs text-[#555555]">
                  <th className="px-4 py-3 font-medium">美容师</th>
                  <th className="px-4 py-3 font-medium">月份</th>
                  <th className="px-4 py-3 font-medium">基本工资</th>
                  <th className="px-4 py-3 font-medium">提成</th>
                  <th className="px-4 py-3 font-medium">奖金</th>
                  <th className="px-4 py-3 font-medium">扣款</th>
                  <th className="px-4 py-3 font-medium">实发</th>
                  <th className="px-4 py-3 font-medium">状态</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F0F0]">
                {payrollRecords.map((p) => (
                  <tr
                    key={p.id}
                    className="hover:bg-[#FAFAFA] transition-colors"
                  >
                    <td className="px-4 py-3 font-medium text-[#111111]">
                      {p.beauticianName}
                    </td>
                    <td className="px-4 py-3 text-[#555555]">{p.month}</td>
                    <td className="px-4 py-3 text-[#555555]">
                      ¥{p.baseSalary.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-[#555555]">
                      ¥{p.commission.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-success">
                      ¥{p.bonus.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-danger">
                      ¥{p.deduction.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#111111]">
                      ¥{p.total.toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={p.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* Staff Form Modal */}
      <StaffFormModal
        open={showForm}
        onClose={() => {
          setShowForm(false)
          setEditingStaff(null)
        }}
        staff={editingStaff}
        onSave={handleSave}
      />
    </div>
  )
}

function StaffFormModal({
  open,
  onClose,
  staff,
  onSave,
}: {
  open: boolean
  onClose: () => void
  staff: Beautician | null
  onSave: (b: Beautician) => void
}) {
  const [form, setForm] = useState<Partial<Beautician>>({})

  const resetForm = useCallback(() => {
    setForm(
      staff || {
        name: "",
        phone: "",
        gender: "女",
        age: 25,
        position: "美容师",
        joinDate: new Date().toISOString().split("T")[0],
        status: "active",
        specialty: [],
        monthlyBookings: 0,
        monthlyRevenue: 0,
        rating: 5,
      }
    )
  }, [staff])

  const [prevOpen, setPrevOpen] = useState(open)
  if (open !== prevOpen) {
    setPrevOpen(open)
    if (open) resetForm()
  }

  const toggleSpecialty = (s: string) => {
    const current = (form.specialty || []) as string[]
    if (current.includes(s)) {
      setForm({ ...form, specialty: current.filter((x) => x !== s) })
    } else {
      setForm({ ...form, specialty: [...current, s] })
    }
  }

  const handleSubmit = () => {
    if (!form.name) return
    onSave({
      ...(staff || {
        id: "",
        name: "",
        phone: "",
        gender: "女",
        age: 25,
        position: "美容师",
        joinDate: "",
        status: "active" as BeauticianStatus,
        avatar: "",
        specialty: [],
        monthlyBookings: 0,
        monthlyRevenue: 0,
        rating: 5,
      }),
      ...form,
    } as Beautician)
  }

  return (
    <Modal open={open} onClose={onClose} title={staff ? "编辑美容师" : "新增美容师"}>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#555555]">
              姓名
            </label>
            <input
              value={form.name || ""}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-lg border border-[#DDDDDD] bg-white py-2 px-3 text-sm outline-none focus:border-[#e04496]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#555555]">
              手机号
            </label>
            <input
              value={form.phone || ""}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full rounded-lg border border-[#DDDDDD] bg-white py-2 px-3 text-sm outline-none focus:border-[#e04496]"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#555555]">
              职位
            </label>
            <select
              value={form.position || "美容师"}
              onChange={(e) => setForm({ ...form, position: e.target.value })}
              className="w-full rounded-lg border border-[#DDDDDD] bg-white py-2 px-3 text-sm outline-none focus:border-[#e04496]"
            >
              <option>初级美容师</option>
              <option>美容师</option>
              <option>高级美容师</option>
              <option>资深美容师</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#555555]">
              状态
            </label>
            <select
              value={form.status || "active"}
              onChange={(e) =>
                setForm({ ...form, status: e.target.value as BeauticianStatus })
              }
              className="w-full rounded-lg border border-[#DDDDDD] bg-white py-2 px-3 text-sm outline-none focus:border-[#e04496]"
            >
              <option value="active">在职</option>
              <option value="leave">休假</option>
              <option value="resigned">离职</option>
            </select>
          </div>
        </div>
        <div>
          <label className="mb-2 block text-xs font-medium text-[#555555]">
            专长
          </label>
          <div className="flex gap-2 flex-wrap">
            {projectCategories.map((cat) => {
              const selected = ((form.specialty || []) as string[]).includes(cat)
              return (
                <button
                  key={cat}
                  onClick={() => toggleSpecialty(cat)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                    selected
                      ? "border-[#e04496] bg-[#e04496] text-white"
                      : "border-[#DDDDDD] text-[#555555] hover:border-[#e04496]"
                  )}
                >
                  {cat}
                </button>
              )
            })}
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <ActionButton onClick={onClose} label="取消" variant="ghost" />
          <ActionButton onClick={handleSubmit} label="保存" variant="primary" />
        </div>
      </div>
    </Modal>
  )
}

/* ==========================================================
   Project Management Module
   ========================================================== */
function ProjectManagementModule() {
  const [projects, setProjects] = useState<Project[]>(projectsData)
  const [showForm, setShowForm] = useState(false)
  const [editingProject, setEditingProject] = useState<Project | null>(null)
  const [search, setSearch] = useState("")
  const [catFilter, setCatFilter] = useState("all")
  const [batchMode, setBatchMode] = useState(false)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())

  const filtered = useMemo(() => {
    return projects.filter((p) => {
      const matchSearch =
        !search ||
        p.name.includes(search) ||
        p.id.toLowerCase().includes(search.toLowerCase())
      const matchCat = catFilter === "all" || p.category === catFilter
      return matchSearch && matchCat
    })
  }, [projects, search, catFilter])

  const handleDelete = (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id))
  }

  const handleToggleStatus = (id: string) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, status: p.status === "on" ? "off" : "on" as ProjectStatus } : p
      )
    )
  }

  const handleSave = (p: Project) => {
    setProjects((prev) => {
      const idx = prev.findIndex((x) => x.id === p.id)
      if (idx >= 0) {
        const next = [...prev]
        next[idx] = p
        return next
      }
      return [...prev, { ...p, id: `P${String(prev.length + 1).padStart(3, "0")}` }]
    })
    setShowForm(false)
    setEditingProject(null)
  }

  const handleBatchPriceAdjust = () => {
    if (selectedIds.size === 0) return
    const pctStr = prompt("请输入价格调整百分比（正数涨价，负数降价）：")
    if (!pctStr) return
    const pct = parseFloat(pctStr)
    if (isNaN(pct)) return
    setProjects((prev) =>
      prev.map((p) =>
        selectedIds.has(p.id)
          ? { ...p, price: Math.round(p.price * (1 + pct / 100)) }
          : p
      )
    )
    setBatchMode(false)
    setSelectedIds(new Set())
  }

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <div>
      <SectionHeader
        label="项目管理"
        title="美容项目与服务目录"
        subtitle="项目上下架、价格调整、分类管理。"
      />

      <motion.div {...fadeInUp}>
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 max-w-xs">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#999999]"
            />
            <input
              type="text"
              placeholder="搜索项目名称"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-[#DDDDDD] bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-[#e04496]"
            />
          </div>
          <div className="flex gap-1">
            <button
              onClick={() => setCatFilter("all")}
              className={cn(
                "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                catFilter === "all"
                  ? "bg-[#222842] text-white"
                  : "bg-[#F5F5F0] text-[#555555] hover:bg-[#e8e8e0]"
              )}
            >
              全部
            </button>
            {projectCategories.map((c) => (
              <button
                key={c}
                onClick={() => setCatFilter(c)}
                className={cn(
                  "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                  catFilter === c
                    ? "bg-[#e04496] text-white"
                    : "bg-[#F5F5F0] text-[#555555] hover:bg-[#e8e8e0]"
                )}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="flex-1" />
          {batchMode && selectedIds.size > 0 && (
            <ActionButton
              onClick={handleBatchPriceAdjust}
              icon="Percent"
              label="批量调价"
              variant="secondary"
            />
          )}
          <ActionButton
            onClick={() => setBatchMode(!batchMode)}
            icon={batchMode ? "X" : "Check"}
            label={batchMode ? "取消" : "批量操作"}
            variant="secondary"
          />
          <ActionButton
            onClick={() => {
              setEditingProject(null)
              setShowForm(true)
            }}
            icon="Plus"
            label="新增项目"
            variant="primary"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((p) => (
            <motion.div
              key={p.id}
              variants={staggerItem}
              className="rounded-xl bg-white p-5 shadow-card"
            >
              {batchMode && (
                <div className="mb-3 flex items-center">
                  <button
                    onClick={() => toggleSelect(p.id)}
                    className={cn(
                      "flex h-5 w-5 items-center justify-center rounded border transition-colors",
                      selectedIds.has(p.id)
                        ? "border-[#e04496] bg-[#e04496] text-white"
                        : "border-[#DDDDDD]"
                    )}
                  >
                    {selectedIds.has(p.id) && <Check size={12} />}
                  </button>
                </div>
              )}
              <div className="mb-3 flex items-start justify-between">
                <div>
                  <p className="text-sm font-semibold text-[#111111]">
                    {p.name}
                  </p>
                  <p className="text-xs text-[#999999]">{p.category}</p>
                </div>
                <StatusBadge status={p.status} />
              </div>
              <p className="mb-3 text-xs text-[#555555] line-clamp-2">
                {p.description}
              </p>
              <div className="mb-3 flex items-center gap-4 text-xs">
                <div>
                  <span className="text-[#999999]">价格: </span>
                  <span className="font-semibold text-[#111111]">¥{p.price}</span>
                </div>
                <div>
                  <span className="text-[#999999]">时长: </span>
                  <span className="font-semibold text-[#111111]">
                    {p.duration}分钟
                  </span>
                </div>
              </div>
              <div className="mb-4 flex items-center gap-4 text-xs">
                <div>
                  <span className="text-[#999999]">预约: </span>
                  <span className="font-medium text-[#111111]">
                    {p.bookings}次
                  </span>
                </div>
                <div>
                  <span className="text-[#999999]">营收: </span>
                  <span className="font-medium text-[#111111]">
                    ¥{p.revenue.toLocaleString()}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-[#F0F0F0] pt-3">
                <button
                  onClick={() => handleToggleStatus(p.id)}
                  className={cn(
                    "rounded-md px-2 py-1 text-xs font-medium transition-colors",
                    p.status === "on"
                      ? "bg-warning/10 text-warning hover:bg-warning/20"
                      : "bg-success/10 text-success hover:bg-success/20"
                  )}
                >
                  {p.status === "on" ? "下架" : "上架"}
                </button>
                <div className="flex gap-1">
                  <button
                    onClick={() => {
                      setEditingProject(p)
                      setShowForm(true)
                    }}
                    className="rounded-md p-1.5 text-[#7A8BFF] hover:bg-[#7A8BFF]/10 transition-colors"
                  >
                    <Edit2 size={14} />
                  </button>
                  <button
                    onClick={() => handleDelete(p.id)}
                    className="rounded-md p-1.5 text-danger hover:bg-danger/10 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      <ProjectFormModal
        open={showForm}
        onClose={() => {
          setShowForm(false)
          setEditingProject(null)
        }}
        project={editingProject}
        onSave={handleSave}
      />
    </div>
  )
}

function ProjectFormModal({
  open,
  onClose,
  project,
  onSave,
}: {
  open: boolean
  onClose: () => void
  project: Project | null
  onSave: (p: Project) => void
}) {
  const [form, setForm] = useState<Partial<Project>>({})

  const resetForm = useCallback(() => {
    setForm(
      project || {
        name: "",
        category: "面部护理",
        price: 200,
        duration: 60,
        description: "",
        suitable: "",
        status: "on",
      }
    )
  }, [project])

  const [prevOpen, setPrevOpen] = useState(open)
  if (open !== prevOpen) {
    setPrevOpen(open)
    if (open) resetForm()
  }

  const handleSubmit = () => {
    if (!form.name || !form.price) return
    onSave({
      ...(project || {
        id: "",
        name: "",
        category: "",
        price: 0,
        duration: 0,
        description: "",
        suitable: "",
        status: "on" as ProjectStatus,
        bookings: 0,
        revenue: 0,
      }),
      ...form,
    } as Project)
  }

  return (
    <Modal open={open} onClose={onClose} title={project ? "编辑项目" : "新增项目"}>
      <div className="space-y-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-[#555555]">
            项目名称
          </label>
          <input
            value={form.name || ""}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-lg border border-[#DDDDDD] bg-white py-2 px-3 text-sm outline-none focus:border-[#e04496]"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#555555]">
              分类
            </label>
            <select
              value={form.category || "面部护理"}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full rounded-lg border border-[#DDDDDD] bg-white py-2 px-3 text-sm outline-none focus:border-[#e04496]"
            >
              {projectCategories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#555555]">
              价格 (¥)
            </label>
            <input
              type="number"
              value={form.price || ""}
              onChange={(e) =>
                setForm({ ...form, price: parseInt(e.target.value) || 0 })
              }
              className="w-full rounded-lg border border-[#DDDDDD] bg-white py-2 px-3 text-sm outline-none focus:border-[#e04496]"
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-[#555555]">
            时长 (分钟)
          </label>
          <input
            type="number"
            value={form.duration || ""}
            onChange={(e) =>
              setForm({ ...form, duration: parseInt(e.target.value) || 0 })
            }
            className="w-full rounded-lg border border-[#DDDDDD] bg-white py-2 px-3 text-sm outline-none focus:border-[#e04496]"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-[#555555]">
            项目描述
          </label>
          <textarea
            value={form.description || ""}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={2}
            className="w-full rounded-lg border border-[#DDDDDD] bg-white py-2 px-3 text-sm outline-none focus:border-[#e04496] resize-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-[#555555]">
            适用人群
          </label>
          <input
            value={form.suitable || ""}
            onChange={(e) => setForm({ ...form, suitable: e.target.value })}
            className="w-full rounded-lg border border-[#DDDDDD] bg-white py-2 px-3 text-sm outline-none focus:border-[#e04496]"
          />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <ActionButton onClick={onClose} label="取消" variant="ghost" />
          <ActionButton onClick={handleSubmit} label="保存" variant="primary" />
        </div>
      </div>
    </Modal>
  )
}

/* ==========================================================
   Order Management Module
   ========================================================== */
function OrderManagementModule() {
  const [orders, setOrders] = useState<Order[]>(ordersData)
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all")
  const [search, setSearch] = useState("")
  const [activeTab, setActiveTab] = useState<"orders" | "verification">("orders")

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      const matchStatus = statusFilter === "all" || o.status === statusFilter
      const matchSearch =
        !search ||
        o.customerName.includes(search) ||
        o.beauticianName.includes(search) ||
        o.id.toLowerCase().includes(search.toLowerCase())
      return matchStatus && matchSearch
    })
  }, [orders, statusFilter, search])

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { all: orders.length }
    orders.forEach((o) => {
      counts[o.status] = (counts[o.status] || 0) + 1
    })
    return counts
  }, [orders])

  const handleStatusChange = (id: string, newStatus: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status: newStatus } : o))
    )
  }

  const statusTabs: { key: OrderStatus | "all"; label: string }[] = [
    { key: "all", label: `全部 (${statusCounts.all || 0})` },
    { key: "pending", label: `待确认 (${statusCounts.pending || 0})` },
    { key: "confirmed", label: `已确认 (${statusCounts.confirmed || 0})` },
    { key: "verified", label: `已核销 (${statusCounts.verified || 0})` },
    { key: "cancelled", label: `已取消 (${statusCounts.cancelled || 0})` },
    { key: "exception", label: `异常 (${statusCounts.exception || 0})` },
  ]

  return (
    <div>
      <SectionHeader
        label="订单管理"
        title="预约订单全流程管理"
        subtitle="查看、筛选、处理所有预约订单，核销记录一目了然。"
      />

      <div className="mb-6 flex gap-1 rounded-xl border border-[#DDDDDD] bg-white p-1 w-fit">
        {[
          { key: "orders" as const, label: "订单列表", icon: "ShoppingCart" },
          { key: "verification" as const, label: "核销记录", icon: "CheckCircle" },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key)}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium transition-colors",
              activeTab === t.key
                ? "bg-[#e04496] text-white"
                : "text-[#555555] hover:text-[#111111]"
            )}
          >
            {getIcon(t.icon, 14)}
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === "orders" && (
        <motion.div {...fadeInUp}>
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <div className="relative max-w-xs">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#999999]"
              />
              <input
                type="text"
                placeholder="搜索客户/美容师/订单号"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-lg border border-[#DDDDDD] bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-[#e04496]"
              />
            </div>
            <div className="flex-1" />
            <ActionButton
              onClick={() => {}}
              icon="Download"
              label="导出订单"
              variant="secondary"
            />
          </div>

          {/* Status tabs */}
          <div className="mb-4 flex gap-1 flex-wrap">
            {statusTabs.map((s) => (
              <button
                key={s.key}
                onClick={() => setStatusFilter(s.key)}
                className={cn(
                  "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                  statusFilter === s.key
                    ? "bg-[#e04496] text-white"
                    : "bg-[#F5F5F0] text-[#555555] hover:bg-[#e8e8e0]"
                )}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="rounded-xl border border-[#EEEEEE] bg-white overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#FAFAFA] text-left text-xs text-[#555555]">
                  <th className="px-4 py-3 font-medium">订单号</th>
                  <th className="px-4 py-3 font-medium">客户</th>
                  <th className="px-4 py-3 font-medium">美容师</th>
                  <th className="px-4 py-3 font-medium">项目</th>
                  <th className="px-4 py-3 font-medium">预约时间</th>
                  <th className="px-4 py-3 font-medium">金额</th>
                  <th className="px-4 py-3 font-medium">状态</th>
                  <th className="px-4 py-3 font-medium text-right">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F0F0]">
                {filtered.map((o) => (
                  <tr
                    key={o.id}
                    className="hover:bg-[#FAFAFA] transition-colors"
                  >
                    <td className="px-4 py-3 text-[#999999]">{o.id}</td>
                    <td className="px-4 py-3 font-medium text-[#111111]">
                      {o.customerName}
                    </td>
                    <td className="px-4 py-3 text-[#555555]">
                      {o.beauticianName}
                    </td>
                    <td className="px-4 py-3 text-[#555555]">{o.projectName}</td>
                    <td className="px-4 py-3 text-[#555555]">
                      {o.date} {o.time}
                    </td>
                    <td className="px-4 py-3 font-medium text-[#111111]">
                      ¥{o.price}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={o.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {o.status === "pending" && (
                          <>
                            <button
                              onClick={() =>
                                handleStatusChange(o.id, "confirmed")
                              }
                              className="rounded-md bg-success/10 px-2 py-1 text-xs font-medium text-success hover:bg-success/20 transition-colors"
                            >
                              确认
                            </button>
                            <button
                              onClick={() =>
                                handleStatusChange(o.id, "cancelled")
                              }
                              className="rounded-md bg-[#F5F5F0] px-2 py-1 text-xs font-medium text-[#999999] hover:bg-[#e8e8e0] transition-colors"
                            >
                              取消
                            </button>
                          </>
                        )}
                        {o.status === "confirmed" && (
                          <button
                            onClick={() =>
                              handleStatusChange(o.id, "verified")
                            }
                            className="rounded-md bg-[#7A8BFF]/10 px-2 py-1 text-xs font-medium text-[#7A8BFF] hover:bg-[#7A8BFF]/20 transition-colors"
                          >
                            核销
                          </button>
                        )}
                        {o.status === "exception" && (
                          <button
                            onClick={() =>
                              handleStatusChange(o.id, "confirmed")
                            }
                            className="rounded-md bg-warning/10 px-2 py-1 text-xs font-medium text-warning hover:bg-warning/20 transition-colors"
                          >
                            处理
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="py-12 text-center text-sm text-[#999999]">
                没有找到匹配的订单
              </div>
            )}
          </div>
        </motion.div>
      )}

      {activeTab === "verification" && (
        <motion.div {...fadeInUp}>
          <div className="rounded-xl border border-[#EEEEEE] bg-white overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#FAFAFA] text-left text-xs text-[#555555]">
                  <th className="px-4 py-3 font-medium">核销编号</th>
                  <th className="px-4 py-3 font-medium">订单号</th>
                  <th className="px-4 py-3 font-medium">客户</th>
                  <th className="px-4 py-3 font-medium">美容师</th>
                  <th className="px-4 py-3 font-medium">项目</th>
                  <th className="px-4 py-3 font-medium">核销时间</th>
                  <th className="px-4 py-3 font-medium">核销人</th>
                  <th className="px-4 py-3 font-medium text-right">金额</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F0F0]">
                {verificationRecords.map((v) => (
                  <tr
                    key={v.id}
                    className="hover:bg-[#FAFAFA] transition-colors"
                  >
                    <td className="px-4 py-3 text-[#999999]">{v.id}</td>
                    <td className="px-4 py-3 text-[#999999]">{v.orderId}</td>
                    <td className="px-4 py-3 font-medium text-[#111111]">
                      {v.customerName}
                    </td>
                    <td className="px-4 py-3 text-[#555555]">
                      {v.beauticianName}
                    </td>
                    <td className="px-4 py-3 text-[#555555]">{v.projectName}</td>
                    <td className="px-4 py-3 text-[#555555]">{v.verifiedAt}</td>
                    <td className="px-4 py-3 text-[#555555]">{v.verifiedBy}</td>
                    <td className="px-4 py-3 text-right font-medium text-[#111111]">
                      ¥{v.amount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </div>
  )
}

/* ==========================================================
   Activities & Coupons Module
   ========================================================== */
function ActivitiesCouponsModule() {
  const [activeTab, setActiveTab] = useState<"activities" | "coupons">("activities")
  const [activities, setActivities] = useState(activitiesData)
  const [coupons, setCoupons] = useState(couponsData)
  const [showActivityForm, setShowActivityForm] = useState(false)
  const [showCouponForm, setShowCouponForm] = useState(false)
  const [editingActivity, setEditingActivity] = useState<typeof activities[0] | null>(null)
  const [editingCoupon, setEditingCoupon] = useState<typeof coupons[0] | null>(null)

  const handleDeleteActivity = (id: string) => {
    setActivities((prev) => prev.filter((a) => a.id !== id))
  }

  const handleDeleteCoupon = (id: string) => {
    setCoupons((prev) => prev.filter((c) => c.id !== id))
  }

  const handleSaveActivity = (a: typeof activities[0]) => {
    setActivities((prev) => {
      const idx = prev.findIndex((x) => x.id === a.id)
      if (idx >= 0) {
        const next = [...prev]
        next[idx] = a
        return next
      }
      return [...prev, { ...a, id: `A${String(prev.length + 1).padStart(3, "0")}` }]
    })
    setShowActivityForm(false)
    setEditingActivity(null)
  }

  const handleSaveCoupon = (c: typeof coupons[0]) => {
    setCoupons((prev) => {
      const idx = prev.findIndex((x) => x.id === c.id)
      if (idx >= 0) {
        const next = [...prev]
        next[idx] = c
        return next
      }
      return [...prev, { ...c, id: `CP${String(prev.length + 1).padStart(3, "0")}` }]
    })
    setShowCouponForm(false)
    setEditingCoupon(null)
  }

  return (
    <div>
      <SectionHeader
        label="活动与优惠券"
        title="营销活动与优惠券管理"
        subtitle="创建活动、管理优惠券、追踪使用效果。"
      />

      <div className="mb-6 flex gap-1 rounded-xl border border-[#DDDDDD] bg-white p-1 w-fit">
        {[
          { key: "activities" as const, label: "营销活动", icon: "Gift" },
          { key: "coupons" as const, label: "优惠券", icon: "Tag" },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key)}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium transition-colors",
              activeTab === t.key
                ? "bg-[#e04496] text-white"
                : "text-[#555555] hover:text-[#111111]"
            )}
          >
            {getIcon(t.icon, 14)}
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === "activities" && (
        <motion.div {...fadeInUp}>
          <div className="mb-4 flex justify-end">
            <ActionButton
              onClick={() => {
                setEditingActivity(null)
                setShowActivityForm(true)
              }}
              icon="Plus"
              label="创建活动"
              variant="primary"
            />
          </div>
          <div className="space-y-3">
            {activities.map((a) => (
              <div
                key={a.id}
                className="rounded-xl bg-white p-5 shadow-card"
              >
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-xl"
                      style={{
                        background:
                          a.type === "discount"
                            ? "linear-gradient(135deg, #e04496, #F72585)"
                            : a.type === "combo"
                            ? "linear-gradient(135deg, #7A8BFF, #4ECDC4)"
                            : a.type === "gift"
                            ? "linear-gradient(135deg, #FFB347, #FF5E99)"
                            : "linear-gradient(135deg, #B76CFD, #7A8BFF)",
                      }}
                    >
                      <Gift size={18} className="text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#111111]">
                        {a.title}
                      </p>
                      <p className="text-xs text-[#999999]">
                        {a.startDate} ~ {a.endDate}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={a.status} />
                </div>
                <p className="mb-3 text-sm text-[#555555]">{a.description}</p>
                <div className="flex items-center gap-6 text-xs text-[#555555]">
                  <div>
                    参与人数: <span className="font-semibold text-[#111111]">{a.participants}</span>
                  </div>
                  <div>
                    活动营收: <span className="font-semibold text-[#111111]">¥{a.revenue.toLocaleString()}</span>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-end gap-1 border-t border-[#F0F0F0] pt-3">
                  <button
                    onClick={() => {
                      setEditingActivity(a)
                      setShowActivityForm(true)
                    }}
                    className="rounded-md p-1.5 text-[#7A8BFF] hover:bg-[#7A8BFF]/10 transition-colors"
                  >
                    <Edit2 size={14} />
                  </button>
                  <button
                    onClick={() => handleDeleteActivity(a.id)}
                    className="rounded-md p-1.5 text-danger hover:bg-danger/10 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {activeTab === "coupons" && (
        <motion.div {...fadeInUp}>
          <div className="mb-4 flex justify-end">
            <ActionButton
              onClick={() => {
                setEditingCoupon(null)
                setShowCouponForm(true)
              }}
              icon="Plus"
              label="新增优惠券"
              variant="primary"
            />
          </div>
          <div className="rounded-xl border border-[#EEEEEE] bg-white overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#FAFAFA] text-left text-xs text-[#555555]">
                  <th className="px-4 py-3 font-medium">券码</th>
                  <th className="px-4 py-3 font-medium">名称</th>
                  <th className="px-4 py-3 font-medium">优惠</th>
                  <th className="px-4 py-3 font-medium">最低消费</th>
                  <th className="px-4 py-3 font-medium">使用进度</th>
                  <th className="px-4 py-3 font-medium">有效期</th>
                  <th className="px-4 py-3 font-medium">状态</th>
                  <th className="px-4 py-3 font-medium text-right">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F0F0]">
                {coupons.map((c) => (
                  <tr
                    key={c.id}
                    className="hover:bg-[#FAFAFA] transition-colors"
                  >
                    <td className="px-4 py-3 font-mono text-xs text-[#7A8BFF]">
                      {c.code}
                    </td>
                    <td className="px-4 py-3 font-medium text-[#111111]">
                      {c.name}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-semibold text-[#e04496]">
                        {c.type === "percentage"
                          ? `${c.value}% off`
                          : `¥${c.value}`}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#555555]">
                      ¥{c.minSpend}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-20 overflow-hidden rounded-full bg-[#F5F5F0]">
                          <div
                            className="h-full rounded-full bg-[#e04496]"
                            style={{
                              width: `${Math.min(
                                (c.usageCount / c.usageLimit) * 100,
                                100
                              )}%`,
                            }}
                          />
                        </div>
                        <span className="text-xs text-[#555555]">
                          {c.usageCount}/{c.usageLimit}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#555555]">
                      {c.startDate} ~ {c.endDate}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => {
                            setEditingCoupon(c)
                            setShowCouponForm(true)
                          }}
                          className="rounded-md p-1.5 text-[#7A8BFF] hover:bg-[#7A8BFF]/10 transition-colors"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => handleDeleteCoupon(c.id)}
                          className="rounded-md p-1.5 text-danger hover:bg-danger/10 transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* Simple forms using Modal */}
      <Modal
        open={showActivityForm}
        onClose={() => {
          setShowActivityForm(false)
          setEditingActivity(null)
        }}
        title={editingActivity ? "编辑活动" : "创建活动"}
      >
        <ActivityForm
          activity={editingActivity}
          onSave={handleSaveActivity}
          onClose={() => {
            setShowActivityForm(false)
            setEditingActivity(null)
          }}
        />
      </Modal>

      <Modal
        open={showCouponForm}
        onClose={() => {
          setShowCouponForm(false)
          setEditingCoupon(null)
        }}
        title={editingCoupon ? "编辑优惠券" : "新增优惠券"}
      >
        <CouponForm
          coupon={editingCoupon}
          onSave={handleSaveCoupon}
          onClose={() => {
            setShowCouponForm(false)
            setEditingCoupon(null)
          }}
        />
      </Modal>
    </div>
  )
}

function ActivityForm({
  activity,
  onSave,
  onClose,
}: {
  activity: typeof activitiesData[0] | null
  onSave: (a: typeof activitiesData[0]) => void
  onClose: () => void
}) {
  const [form, setForm] = useState(
    activity || {
      id: "",
      title: "",
      type: "discount" as const,
      startDate: "",
      endDate: "",
      description: "",
      status: "upcoming" as const,
      participants: 0,
      revenue: 0,
    }
  )

  return (
    <div className="space-y-4">
      <div>
        <label className="mb-1 block text-xs font-medium text-[#555555]">
          活动名称
        </label>
        <input
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          className="w-full rounded-lg border border-[#DDDDDD] bg-white py-2 px-3 text-sm outline-none focus:border-[#e04496]"
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-[#555555]">
            类型
          </label>
          <select
            value={form.type}
            onChange={(e) =>
              setForm({ ...form, type: e.target.value as typeof form.type })
            }
            className="w-full rounded-lg border border-[#DDDDDD] bg-white py-2 px-3 text-sm outline-none focus:border-[#e04496]"
          >
            <option value="discount">折扣</option>
            <option value="combo">套餐</option>
            <option value="gift">赠品</option>
            <option value="limited">限量</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-[#555555]">
            状态
          </label>
          <select
            value={form.status}
            onChange={(e) =>
              setForm({ ...form, status: e.target.value as typeof form.status })
            }
            className="w-full rounded-lg border border-[#DDDDDD] bg-white py-2 px-3 text-sm outline-none focus:border-[#e04496]"
          >
            <option value="upcoming">未开始</option>
            <option value="active">进行中</option>
            <option value="ended">已结束</option>
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-[#555555]">
            开始日期
          </label>
          <input
            type="date"
            value={form.startDate}
            onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            className="w-full rounded-lg border border-[#DDDDDD] bg-white py-2 px-3 text-sm outline-none focus:border-[#e04496]"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-[#555555]">
            结束日期
          </label>
          <input
            type="date"
            value={form.endDate}
            onChange={(e) => setForm({ ...form, endDate: e.target.value })}
            className="w-full rounded-lg border border-[#DDDDDD] bg-white py-2 px-3 text-sm outline-none focus:border-[#e04496]"
          />
        </div>
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-[#555555]">
          活动描述
        </label>
        <textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          rows={2}
          className="w-full rounded-lg border border-[#DDDDDD] bg-white py-2 px-3 text-sm outline-none focus:border-[#e04496] resize-none"
        />
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <ActionButton onClick={onClose} label="取消" variant="ghost" />
        <ActionButton onClick={() => onSave(form)} label="保存" variant="primary" />
      </div>
    </div>
  )
}

function CouponForm({
  coupon,
  onSave,
  onClose,
}: {
  coupon: typeof couponsData[0] | null
  onSave: (c: typeof couponsData[0]) => void
  onClose: () => void
}) {
  const [form, setForm] = useState(
    coupon || {
      id: "",
      code: "",
      name: "",
      type: "percentage" as const,
      value: 0,
      minSpend: 0,
      usageLimit: 100,
      usageCount: 0,
      startDate: "",
      endDate: "",
      status: "active" as const,
    }
  )

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-[#555555]">
            券码
          </label>
          <input
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value })}
            className="w-full rounded-lg border border-[#DDDDDD] bg-white py-2 px-3 text-sm outline-none focus:border-[#e04496]"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-[#555555]">
            名称
          </label>
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-lg border border-[#DDDDDD] bg-white py-2 px-3 text-sm outline-none focus:border-[#e04496]"
          />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-[#555555]">
            类型
          </label>
          <select
            value={form.type}
            onChange={(e) =>
              setForm({ ...form, type: e.target.value as typeof form.type })
            }
            className="w-full rounded-lg border border-[#DDDDDD] bg-white py-2 px-3 text-sm outline-none focus:border-[#e04496]"
          >
            <option value="percentage">百分比</option>
            <option value="fixed">固定金额</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-[#555555]">
            面值
          </label>
          <input
            type="number"
            value={form.value}
            onChange={(e) =>
              setForm({ ...form, value: parseInt(e.target.value) || 0 })
            }
            className="w-full rounded-lg border border-[#DDDDDD] bg-white py-2 px-3 text-sm outline-none focus:border-[#e04496]"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-[#555555]">
            最低消费
          </label>
          <input
            type="number"
            value={form.minSpend}
            onChange={(e) =>
              setForm({ ...form, minSpend: parseInt(e.target.value) || 0 })
            }
            className="w-full rounded-lg border border-[#DDDDDD] bg-white py-2 px-3 text-sm outline-none focus:border-[#e04496]"
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-[#555555]">
            开始日期
          </label>
          <input
            type="date"
            value={form.startDate}
            onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            className="w-full rounded-lg border border-[#DDDDDD] bg-white py-2 px-3 text-sm outline-none focus:border-[#e04496]"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-[#555555]">
            结束日期
          </label>
          <input
            type="date"
            value={form.endDate}
            onChange={(e) => setForm({ ...form, endDate: e.target.value })}
            className="w-full rounded-lg border border-[#DDDDDD] bg-white py-2 px-3 text-sm outline-none focus:border-[#e04496]"
          />
        </div>
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <ActionButton onClick={onClose} label="取消" variant="ghost" />
        <ActionButton onClick={() => onSave(form)} label="保存" variant="primary" />
      </div>
    </div>
  )
}

/* ==========================================================
   Operations Analytics Module
   ========================================================== */
function OperationsAnalyticsModule() {
  const [activeTab, setActiveTab] = useState<"traffic" | "revenue" | "efficiency">("traffic")

  return (
    <div>
      <SectionHeader
        label="运营分析"
        title="多维运营数据分析"
        subtitle="客流分析、业绩分析、运营效率，数据驱动决策。"
      />

      <div className="mb-6 flex gap-1 rounded-xl border border-[#DDDDDD] bg-white p-1 w-fit">
        {[
          { key: "traffic" as const, label: "客流分析", icon: "Users" },
          { key: "revenue" as const, label: "业绩分析", icon: "BarChart3" },
          { key: "efficiency" as const, label: "运营效率", icon: "Zap" },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key)}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium transition-colors",
              activeTab === t.key
                ? "bg-[#e04496] text-white"
                : "text-[#555555] hover:text-[#111111]"
            )}
          >
            {getIcon(t.icon, 14)}
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === "traffic" && (
        <motion.div {...fadeInUp} className="space-y-6">
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <div className="rounded-xl bg-white p-6 shadow-card">
              <h3 className="mb-4 text-sm font-semibold text-[#111111]">
                月度客流趋势
              </h3>
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={trafficAnalysisData}>
                  <defs>
                    <linearGradient id="colorNew" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#e04496" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#e04496" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorReturning" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7A8BFF" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#7A8BFF" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#999" }} />
                  <YAxis tick={{ fontSize: 12, fill: "#999" }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 12,
                      border: "1px solid #eee",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Area
                    type="monotone"
                    dataKey="newCustomers"
                    name="新客户"
                    stroke="#e04496"
                    strokeWidth={2}
                    fill="url(#colorNew)"
                  />
                  <Area
                    type="monotone"
                    dataKey="returningCustomers"
                    name="回头客"
                    stroke="#7A8BFF"
                    strokeWidth={2}
                    fill="url(#colorReturning)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="rounded-xl bg-white p-6 shadow-card">
              <h3 className="mb-4 text-sm font-semibold text-[#111111]">
                客户来源分布
              </h3>
              <ResponsiveContainer width="100%" height={240}>
                <RePieChart>
                  <Pie
                    data={customerSourceData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={85}
                    dataKey="value"
                    strokeWidth={0}
                  >
                    {customerSourceData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val: number) => [`${val}%`, ""]}
                    contentStyle={{
                      borderRadius: 12,
                      border: "1px solid #eee",
                      fontSize: 12,
                    }}
                  />
                  <Legend
                    wrapperStyle={{ fontSize: 11 }}
                    formatter={(value: string) => (
                      <span style={{ color: "#555" }}>{value}</span>
                    )}
                  />
                </RePieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-card">
            <h3 className="mb-4 text-sm font-semibold text-[#111111]">
              时段客流分布
            </h3>
            <ResponsiveContainer width="100%" height={260}>
              <ReBarChart data={hourlyTrafficData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="hour" tick={{ fontSize: 12, fill: "#999" }} />
                <YAxis tick={{ fontSize: 12, fill: "#999" }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid #eee",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                  }}
                />
                <Bar
                  dataKey="bookings"
                  name="预约数"
                  fill="url(#barGradient)"
                  radius={[6, 6, 0, 0]}
                />
                <defs>
                  <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#e04496" />
                    <stop offset="100%" stopColor="#7A8BFF" />
                  </linearGradient>
                </defs>
              </ReBarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      )}

      {activeTab === "revenue" && (
        <motion.div {...fadeInUp} className="space-y-6">
          <div className="rounded-xl bg-white p-6 shadow-card">
            <h3 className="mb-4 text-sm font-semibold text-[#111111]">
              月度业绩对比
            </h3>
            <ResponsiveContainer width="100%" height={320}>
              <ReBarChart data={revenueAnalysisData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#999" }} />
                <YAxis
                  tick={{ fontSize: 12, fill: "#999" }}
                  tickFormatter={(v: number) => `¥${(v / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  formatter={(val: number) => [`¥${val.toLocaleString()}`, ""]}
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid #eee",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar
                  dataKey="revenue"
                  name="本月营收"
                  fill="#e04496"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="target"
                  name="目标"
                  fill="#7A8BFF"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="lastYear"
                  name="去年同期"
                  fill="#DDDDDD"
                  radius={[4, 4, 0, 0]}
                />
              </ReBarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <div className="rounded-xl bg-white p-6 shadow-card">
              <h3 className="mb-4 text-sm font-semibold text-[#111111]">
                项目营收占比
              </h3>
              <ResponsiveContainer width="100%" height={260}>
                <RePieChart>
                  <Pie
                    data={revenueByCategoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={90}
                    dataKey="value"
                    strokeWidth={0}
                  >
                    {revenueByCategoryData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val: number) => [`¥${val.toLocaleString()}`, ""]}
                    contentStyle={{
                      borderRadius: 12,
                      border: "1px solid #eee",
                      fontSize: 12,
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </RePieChart>
              </ResponsiveContainer>
            </div>

            <div className="rounded-xl bg-white p-6 shadow-card">
              <h3 className="mb-4 text-sm font-semibold text-[#111111]">
                业绩达成率
              </h3>
              <div className="space-y-4">
                {revenueAnalysisData.map((m) => {
                  const rate = Math.round((m.revenue / m.target) * 100)
                  return (
                    <div key={m.month}>
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="text-[#555555]">{m.month}</span>
                        <span
                          className={cn(
                            "font-semibold",
                            rate >= 100 ? "text-success" : "text-warning"
                          )}
                        >
                          {rate}%
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-[#F5F5F0]">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(rate, 100)}%` }}
                          transition={{ duration: 0.8, ease: "easeOut" }}
                          className={cn(
                            "h-full rounded-full",
                            rate >= 100
                              ? "bg-success"
                              : rate >= 90
                              ? "bg-[#7A8BFF]"
                              : "bg-warning"
                          )}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {activeTab === "efficiency" && (
        <motion.div {...fadeInUp} className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
            {efficiencyData.map((item) => {
              const rate = item.name === "客单价" ? item.value / 5 : item.value
              return (
                <motion.div
                  key={item.name}
                  variants={staggerItem}
                  className="rounded-xl bg-white p-5 shadow-card"
                >
                  <p className="mb-3 text-xs text-[#999999]">{item.name}</p>
                  <p className="mb-2 text-2xl font-bold text-[#111111]">
                    {item.name === "客单价" ? `¥${item.value}` : `${item.value}%`}
                  </p>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="text-[#999999]">行业均值</span>
                    <span className="text-[#555555]">
                      {item.name === "客单价" ? `¥${item.benchmark}` : `${item.benchmark}%`}
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-[#F5F5F0]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(rate, 100)}%` }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                      className="h-full rounded-full"
                      style={{
                        background:
                          item.value >= item.benchmark
                            ? "linear-gradient(90deg, #22C55E, #4ECDC4)"
                            : "linear-gradient(90deg, #FFB347, #FF5E99)",
                      }}
                    />
                  </div>
                  <div className="mt-2 flex items-center gap-1">
                    {item.value >= item.benchmark ? (
                      <ArrowUpRight size={12} className="text-success" />
                    ) : (
                      <ArrowDownRight size={12} className="text-danger" />
                    )}
                    <span
                      className={cn(
                        "text-[10px] font-medium",
                        item.value >= item.benchmark
                          ? "text-success"
                          : "text-danger"
                      )}
                    >
                      {item.value >= item.benchmark ? "高于" : "低于"}行业均值
                      {Math.abs(
                        item.name === "客单价"
                          ? ((item.value - item.benchmark) / item.benchmark) * 100
                          : item.value - item.benchmark
                      ).toFixed(1)}
                      {item.name === "客单价" ? "%" : "%"}
                    </span>
                  </div>
                </motion.div>
              )
            })}
          </div>

          <div className="rounded-xl bg-white p-6 shadow-card">
            <h3 className="mb-4 text-sm font-semibold text-[#111111]">
              美容师人均产出排名
            </h3>
            <ResponsiveContainer width="100%" height={280}>
              <ReBarChart
                data={beauticiansData
                  .filter((b) => b.status === "active")
                  .sort((a, b) => b.monthlyRevenue - a.monthlyRevenue)}
                layout="vertical"
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                  type="number"
                  tick={{ fontSize: 12, fill: "#999" }}
                  tickFormatter={(v: number) => `¥${(v / 1000).toFixed(0)}k`}
                />
                <YAxis
                  dataKey="name"
                  type="category"
                  tick={{ fontSize: 12, fill: "#999" }}
                  width={50}
                />
                <Tooltip
                  formatter={(val: number) => [`¥${val.toLocaleString()}`, "月营收"]}
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid #eee",
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="monthlyRevenue" fill="#e04496" radius={[0, 6, 6, 0]} />
              </ReBarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      )}
    </div>
  )
}

/* ==========================================================
   System Settings Module
   ========================================================== */
function SystemSettingsModule() {
  const [settings, setSettings] = useState(systemSettings)
  const [activeCategory, setActiveCategory] = useState("all")

  const categories = [
    { key: "all", label: "全部设置" },
    { key: "booking", label: "预约规则" },
    { key: "reminder", label: "提醒设置" },
    { key: "salon", label: "门店信息" },
    { key: "attendance", label: "考勤规则" },
    { key: "payroll", label: "绩效工资" },
    { key: "permission", label: "权限管理" },
  ]

  const filtered = useMemo(() => {
    return activeCategory === "all"
      ? settings
      : settings.filter((s) => s.category === activeCategory)
  }, [settings, activeCategory])

  const updateSetting = (id: string, value: string | number | boolean) => {
    setSettings((prev) =>
      prev.map((s) => (s.id === id ? { ...s, value } : s))
    )
  }

  const categoryIcons: Record<string, string> = {
    booking: "Calendar",
    reminder: "Bell",
    salon: "FileText",
    attendance: "Clock",
    payroll: "DollarSign",
    permission: "Shield",
  }

  return (
    <div>
      <SectionHeader
        label="系统设置"
        title="灵活配置，按需定制"
        subtitle="系统参数、规则、权限一站式管理。"
      />

      <div className="mb-6 flex gap-1 rounded-xl border border-[#DDDDDD] bg-white p-1 w-fit flex-wrap">
        {categories.map((c) => (
          <button
            key={c.key}
            onClick={() => setActiveCategory(c.key)}
            className={cn(
              "rounded-lg px-4 py-2 text-sm font-medium transition-colors",
              activeCategory === c.key
                ? "bg-[#e04496] text-white"
                : "text-[#555555] hover:text-[#111111]"
            )}
          >
            {c.label}
          </button>
        ))}
      </div>

      <motion.div {...fadeInUp} className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filtered.map((s) => (
          <motion.div
            key={s.id}
            variants={staggerItem}
            className="rounded-xl bg-white p-5 shadow-card"
          >
            <div className="mb-3 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F5F5F0]">
                {getIcon(categoryIcons[s.category] || "Settings", 16, "text-[#555555]")}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-[#111111]">{s.label}</p>
                <p className="text-[10px] text-[#999999]">{s.description}</p>
              </div>
              <SettingControl
                setting={s}
                onChange={(val) => updateSetting(s.id, val)}
              />
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  )
}

function SettingControl({
  setting,
  onChange,
}: {
  setting: typeof systemSettings[0]
  onChange: (val: string | number | boolean) => void
}) {
  if (setting.type === "boolean") {
    return (
      <button
        onClick={() => onChange(!setting.value)}
        className={cn(
          "relative h-6 w-11 rounded-full transition-colors",
          setting.value ? "bg-[#e04496]" : "bg-[#DDDDDD]"
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform",
            setting.value ? "translate-x-5.5 left-0.5" : "left-0.5"
          )}
          style={{
            transform: setting.value ? "translateX(20px)" : "translateX(0)",
          }}
        />
      </button>
    )
  }

  if (setting.type === "number") {
    return (
      <input
        type="number"
        value={setting.value as number}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        className="w-24 rounded-lg border border-[#DDDDDD] bg-white py-1.5 px-2 text-right text-sm outline-none focus:border-[#e04496]"
      />
    )
  }

  return (
    <input
      type="text"
      value={setting.value as string}
      onChange={(e) => onChange(e.target.value)}
      className="w-40 rounded-lg border border-[#DDDDDD] bg-white py-1.5 px-2 text-right text-sm outline-none focus:border-[#e04496]"
    />
  )
}

/* ==========================================================
   Main AdminPortal Component
   ========================================================== */
export default function AdminPortal() {
  const [activeModule, setActiveModule] = useState("dashboard")
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  const moduleComponents: Record<string, React.ReactNode> = {
    dashboard: <DashboardModule />,
    customers: <CustomerManagementModule />,
    beauticians: <BeauticianManagementModule />,
    projects: <ProjectManagementModule />,
    orders: <OrderManagementModule />,
    activities: <ActivitiesCouponsModule />,
    analytics: <OperationsAnalyticsModule />,
    settings: <SystemSettingsModule />,
  }

  return (
    <div className="flex min-h-[100dvh]">
      <Sidebar
        activeModule={activeModule}
        onModuleChange={setActiveModule}
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />
      <main
        className="flex-1 pt-[72px] transition-all duration-300"
        style={{
          marginLeft: sidebarCollapsed ? 72 : 240,
          background: "linear-gradient(180deg, #FFFFFF, #FAFAFA)",
        }}
      >
        <div className="mx-auto px-6 py-8" style={{ maxWidth: 1200 }}>
          {/* Page Header */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mb-8"
          >
            <h1 className="font-display text-2xl font-light text-[#111111]">
              {sidebarNavItems.find((i) => i.id === activeModule)?.label}
            </h1>
            <p className="mt-1 text-sm text-[#555555]">
              {activeModule === "dashboard" && "实时数据总览与关键指标监控"}
              {activeModule === "customers" && "客户运营与满意度管理"}
              {activeModule === "beauticians" && "人员、考勤、排班与工资管理"}
              {activeModule === "projects" && "服务目录与定价管理"}
              {activeModule === "orders" && "预约订单全流程处理"}
              {activeModule === "activities" && "营销活动与优惠券管理"}
              {activeModule === "analytics" && "多维数据分析与洞察"}
              {activeModule === "settings" && "系统参数与规则配置"}
            </p>
          </motion.div>

          {/* Module Content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeModule}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              {moduleComponents[activeModule]}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  )
}
