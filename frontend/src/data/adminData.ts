// ==========================================
// Admin Portal Mock Data - BeautyAI
// ==========================================

export interface KpiCard {
  label: string
  value: string | number
  change: number
  changeLabel: string
  icon: string
}

export const kpiData: KpiCard[] = [
  { label: "今日预约量", value: 32, change: 12.5, changeLabel: "较昨日", icon: "Calendar" },
  { label: "本月客流量", value: 486, change: 8.3, changeLabel: "较上月", icon: "Users" },
  { label: "总业绩 (¥)", value: "128,500", change: 15.2, changeLabel: "较上月", icon: "DollarSign" },
  { label: "客户新增", value: 24, change: -3.1, changeLabel: "较上月", icon: "UserPlus" },
]

export interface TopProject {
  rank: number
  name: string
  category: string
  bookings: number
  revenue: number
  trend: number
}

export const topProjectsData: TopProject[] = [
  { rank: 1, name: "深层清洁补水护理", category: "面部护理", bookings: 156, revenue: 46800, trend: 12.3 },
  { rank: 2, name: "光子嫩肤疗程", category: "光电项目", bookings: 98, revenue: 39200, trend: 8.7 },
  { rank: 3, name: "肩颈舒缓按摩", category: "身体护理", bookings: 87, revenue: 17400, trend: -2.1 },
  { rank: 4, name: "玻尿酸深层导入", category: "面部护理", bookings: 72, revenue: 28800, trend: 15.6 },
  { rank: 5, name: "全身SPA护理", category: "身体护理", bookings: 65, revenue: 32500, trend: 5.4 },
]

export const bookingTrendData = [
  { date: "01/01", bookings: 18, customers: 14 },
  { date: "01/02", bookings: 22, customers: 17 },
  { date: "01/03", bookings: 25, customers: 19 },
  { date: "01/04", bookings: 20, customers: 16 },
  { date: "01/05", bookings: 28, customers: 22 },
  { date: "01/06", bookings: 35, customers: 28 },
  { date: "01/07", bookings: 32, customers: 26 },
  { date: "01/08", bookings: 30, customers: 24 },
  { date: "01/09", bookings: 26, customers: 21 },
  { date: "01/10", bookings: 33, customers: 27 },
  { date: "01/11", bookings: 38, customers: 30 },
  { date: "01/12", bookings: 29, customers: 23 },
  { date: "01/13", bookings: 24, customers: 19 },
  { date: "01/14", bookings: 31, customers: 25 },
  { date: "01/15", bookings: 36, customers: 29 },
]

export const revenueByCategoryData = [
  { name: "面部护理", value: 45600, color: "#e04496" },
  { name: "身体护理", value: 32800, color: "#7A8BFF" },
  { name: "光电项目", value: 28500, color: "#4ECDC4" },
  { name: "美甲美睫", value: 12400, color: "#F72585" },
  { name: "其他", value: 9200, color: "#FFB347" },
]

// ==========================================
// Customer Management Data
// ==========================================

export type CustomerTag = "new" | "vip" | "frequent" | "dormant"

export interface Customer {
  id: string
  name: string
  phone: string
  gender: string
  age: number
  tags: CustomerTag[]
  totalSpent: number
  totalVisits: number
  lastVisit: string
  satisfaction: number
  note: string
}

export const customersData: Customer[] = [
  { id: "C001", name: "张晓丽", phone: "138****1234", gender: "女", age: 32, tags: ["vip", "frequent"], totalSpent: 28500, totalVisits: 24, lastVisit: "2024-01-15", satisfaction: 5, note: "VIP客户，偏好面部护理" },
  { id: "C002", name: "李美华", phone: "139****5678", gender: "女", age: 28, tags: ["new"], totalSpent: 1800, totalVisits: 2, lastVisit: "2024-01-13", satisfaction: 4, note: "新客户，需跟进" },
  { id: "C003", name: "王芳", phone: "137****9012", gender: "女", age: 45, tags: ["frequent"], totalSpent: 32100, totalVisits: 36, lastVisit: "2024-01-14", satisfaction: 5, note: "老客户，推荐朋友有优惠" },
  { id: "C004", name: "陈静", phone: "136****3456", gender: "女", age: 29, tags: ["dormant"], totalSpent: 5600, totalVisits: 8, lastVisit: "2023-12-05", satisfaction: 3, note: "沉睡客户，需唤醒" },
  { id: "C005", name: "刘洋", phone: "135****7890", gender: "女", age: 35, tags: ["vip"], totalSpent: 45200, totalVisits: 42, lastVisit: "2024-01-16", satisfaction: 5, note: "最高消费客户" },
  { id: "C006", name: "赵小红", phone: "134****2345", gender: "女", age: 26, tags: ["new", "frequent"], totalSpent: 4200, totalVisits: 5, lastVisit: "2024-01-12", satisfaction: 4, note: "活跃新客户" },
  { id: "C007", name: "孙丽娟", phone: "133****6789", gender: "女", age: 38, tags: ["frequent"], totalSpent: 19800, totalVisits: 20, lastVisit: "2024-01-10", satisfaction: 4, note: "偏好身体护理项目" },
  { id: "C008", name: "周雪", phone: "132****0123", gender: "女", age: 31, tags: ["dormant"], totalSpent: 3600, totalVisits: 6, lastVisit: "2023-11-28", satisfaction: 2, note: "有投诉记录，需关注" },
  { id: "C009", name: "吴敏", phone: "131****4567", gender: "女", age: 27, tags: ["new"], totalSpent: 900, totalVisits: 1, lastVisit: "2024-01-16", satisfaction: 5, note: "首次体验" },
  { id: "C010", name: "郑雅琪", phone: "130****8901", gender: "女", age: 33, tags: ["vip", "frequent"], totalSpent: 38900, totalVisits: 38, lastVisit: "2024-01-15", satisfaction: 5, note: "推荐3位朋友成为客户" },
]

export interface CustomerFeedback {
  id: string
  customerId: string
  customerName: string
  type: "suggestion" | "complaint" | "praise"
  content: string
  rating: number
  date: string
  status: "pending" | "resolved" | "processing"
}

export const customerFeedbacks: CustomerFeedback[] = [
  { id: "F001", customerId: "C001", customerName: "张晓丽", type: "praise", content: "服务非常专业，环境也很好，会继续来。", rating: 5, date: "2024-01-15", status: "resolved" },
  { id: "F002", customerId: "C004", customerName: "陈静", type: "complaint", content: "上次预约等了太久，希望能改进时间管理。", rating: 2, date: "2023-12-06", status: "resolved" },
  { id: "F003", customerId: "C009", customerName: "吴敏", type: "suggestion", content: "希望增加更多面部护理项目选择。", rating: 4, date: "2024-01-16", status: "pending" },
  { id: "F004", customerId: "C008", customerName: "周雪", type: "complaint", content: "美容师服务态度有待改善。", rating: 2, date: "2023-11-29", status: "processing" },
  { id: "F005", customerId: "C006", customerName: "赵小红", type: "praise", content: "光子嫩肤效果很好，推荐！", rating: 5, date: "2024-01-12", status: "resolved" },
]

export interface SatisfactionSurvey {
  id: string
  title: string
  questions: number
  responses: number
  avgScore: number
  status: "active" | "draft" | "closed"
  createdAt: string
  endDate: string
}

export const satisfactionSurveys: SatisfactionSurvey[] = [
  { id: "S001", title: "2024年1月客户满意度调查", questions: 8, responses: 186, avgScore: 4.6, status: "active", createdAt: "2024-01-01", endDate: "2024-01-31" },
  { id: "S002", title: "服务体验专项调查", questions: 5, responses: 92, avgScore: 4.3, status: "active", createdAt: "2024-01-05", endDate: "2024-01-20" },
  { id: "S003", title: "新项目体验反馈", questions: 6, responses: 45, avgScore: 4.8, status: "closed", createdAt: "2023-12-01", endDate: "2023-12-15" },
  { id: "S004", title: "美容师服务评价", questions: 10, responses: 0, avgScore: 0, status: "draft", createdAt: "2024-01-10", endDate: "2024-01-25" },
]

// ==========================================
// Beautician Management Data
// ==========================================

export type BeauticianStatus = "active" | "leave" | "resigned"

export interface Beautician {
  id: string
  name: string
  phone: string
  gender: string
  age: number
  position: string
  joinDate: string
  status: BeauticianStatus
  avatar: string
  specialty: string[]
  monthlyBookings: number
  monthlyRevenue: number
  rating: number
}

export const beauticiansData: Beautician[] = [
  { id: "B001", name: "小美", phone: "138****1111", gender: "女", age: 28, position: "高级美容师", joinDate: "2022-03-15", status: "active", avatar: "", specialty: ["面部护理", "光子嫩肤"], monthlyBookings: 45, monthlyRevenue: 28500, rating: 4.9 },
  { id: "B002", name: "小丽", phone: "139****2222", gender: "女", age: 26, position: "美容师", joinDate: "2023-01-10", status: "active", avatar: "", specialty: ["身体按摩", "SPA"], monthlyBookings: 38, monthlyRevenue: 19200, rating: 4.7 },
  { id: "B003", name: "小芳", phone: "137****3333", gender: "女", age: 30, position: "资深美容师", joinDate: "2021-06-01", status: "active", avatar: "", specialty: ["美甲", "美睫"], monthlyBookings: 52, monthlyRevenue: 22400, rating: 4.8 },
  { id: "B004", name: "小娟", phone: "136****4444", gender: "女", age: 24, position: "初级美容师", joinDate: "2023-07-20", status: "active", avatar: "", specialty: ["面部清洁"], monthlyBookings: 28, monthlyRevenue: 11200, rating: 4.5 },
  { id: "B005", name: "小雪", phone: "135****5555", gender: "女", age: 29, position: "高级美容师", joinDate: "2022-09-01", status: "leave", avatar: "", specialty: ["光电项目", "皮肤管理"], monthlyBookings: 0, monthlyRevenue: 0, rating: 4.9 },
  { id: "B006", name: "小薇", phone: "134****6666", gender: "女", age: 27, position: "美容师", joinDate: "2023-03-15", status: "active", avatar: "", specialty: ["身体护理", "按摩"], monthlyBookings: 35, monthlyRevenue: 17500, rating: 4.6 },
]

export interface AttendanceRecord {
  id: string
  beauticianId: string
  beauticianName: string
  date: string
  checkIn: string
  checkOut: string
  status: "normal" | "late" | "early_leave" | "absent" | "leave"
  note: string
}

export const attendanceRecords: AttendanceRecord[] = [
  { id: "A001", beauticianId: "B001", beauticianName: "小美", date: "2024-01-15", checkIn: "08:55", checkOut: "18:05", status: "normal", note: "" },
  { id: "A002", beauticianId: "B002", beauticianName: "小丽", date: "2024-01-15", checkIn: "09:10", checkOut: "18:00", status: "late", note: "公交延误" },
  { id: "A003", beauticianId: "B003", beauticianName: "小芳", date: "2024-01-15", checkIn: "08:50", checkOut: "17:30", status: "early_leave", note: "家中有事" },
  { id: "A004", beauticianId: "B004", beauticianName: "小娟", date: "2024-01-15", checkIn: "--", checkOut: "--", status: "leave", note: "病假" },
  { id: "A005", beauticianId: "B001", beauticianName: "小美", date: "2024-01-16", checkIn: "08:45", checkOut: "18:10", status: "normal", note: "" },
  { id: "A006", beauticianId: "B002", beauticianName: "小丽", date: "2024-01-16", checkIn: "08:58", checkOut: "18:00", status: "normal", note: "" },
]

export interface ScheduleChange {
  id: string
  beauticianId: string
  beauticianName: string
  originalDate: string
  newDate: string
  originalShift: string
  newShift: string
  reason: string
  status: "pending" | "approved" | "rejected"
  submittedAt: string
}

export const scheduleChanges: ScheduleChange[] = [
  { id: "SC001", beauticianId: "B001", beauticianName: "小美", originalDate: "2024-01-18", newDate: "2024-01-19", originalShift: "早班", newShift: "晚班", reason: "个人事务", status: "pending", submittedAt: "2024-01-15" },
  { id: "SC002", beauticianId: "B003", beauticianName: "小芳", originalDate: "2024-01-17", newDate: "2024-01-18", originalShift: "晚班", newShift: "早班", reason: "交通安排", status: "approved", submittedAt: "2024-01-14" },
  { id: "SC003", beauticianId: "B006", beauticianName: "小薇", originalDate: "2024-01-20", newDate: "2024-01-21", originalShift: "早班", newShift: "休息", reason: "预约体检", status: "pending", submittedAt: "2024-01-16" },
]

export interface PayrollRecord {
  id: string
  beauticianId: string
  beauticianName: string
  month: string
  baseSalary: number
  commission: number
  bonus: number
  deduction: number
  total: number
  status: "draft" | "confirmed" | "paid"
}

export const payrollRecords: PayrollRecord[] = [
  { id: "P001", beauticianId: "B001", beauticianName: "小美", month: "2024-01", baseSalary: 6000, commission: 8550, bonus: 500, deduction: 0, total: 15050, status: "confirmed" },
  { id: "P002", beauticianId: "B002", beauticianName: "小丽", month: "2024-01", baseSalary: 4500, commission: 5760, bonus: 0, deduction: 200, total: 10060, status: "confirmed" },
  { id: "P003", beauticianId: "B003", beauticianName: "小芳", month: "2024-01", baseSalary: 5500, commission: 6720, bonus: 300, deduction: 0, total: 12520, status: "paid" },
  { id: "P004", beauticianId: "B004", beauticianName: "小娟", month: "2024-01", baseSalary: 3500, commission: 3360, bonus: 0, deduction: 0, total: 6860, status: "draft" },
  { id: "P005", beauticianId: "B006", beauticianName: "小薇", month: "2024-01", baseSalary: 4500, commission: 5250, bonus: 0, deduction: 0, total: 9750, status: "confirmed" },
]

// ==========================================
// Project Management Data
// ==========================================

export type ProjectStatus = "on" | "off"

export interface Project {
  id: string
  name: string
  category: string
  price: number
  duration: number
  description: string
  suitable: string
  status: ProjectStatus
  bookings: number
  revenue: number
}

export const projectsData: Project[] = [
  { id: "P001", name: "深层清洁补水护理", category: "面部护理", price: 298, duration: 60, description: "深层清洁毛孔，补水保湿，适合所有肤质", suitable: "所有肤质", status: "on", bookings: 156, revenue: 46488 },
  { id: "P002", name: "光子嫩肤疗程", category: "光电项目", price: 398, duration: 45, description: "利用光子技术改善肤色不均、细纹问题", suitable: "暗沉肌肤", status: "on", bookings: 98, revenue: 39004 },
  { id: "P003", name: "肩颈舒缓按摩", category: "身体护理", price: 198, duration: 45, description: "舒缓肩颈疲劳，放松身心", suitable: "久坐人群", status: "on", bookings: 87, revenue: 17226 },
  { id: "P004", name: "玻尿酸深层导入", category: "面部护理", price: 398, duration: 50, description: "玻尿酸深层补水，提升肌肤弹性", suitable: "干燥肌肤", status: "on", bookings: 72, revenue: 28656 },
  { id: "P005", name: "全身SPA护理", category: "身体护理", price: 498, duration: 90, description: "全身放松护理，精油按摩", suitable: "所有人群", status: "on", bookings: 65, revenue: 32370 },
  { id: "P006", name: "美甲基础款", category: "美甲美睫", price: 128, duration: 60, description: "基础美甲护理，纯色/跳色", suitable: "所有人群", status: "on", bookings: 120, revenue: 15360 },
  { id: "P007", name: "睫毛嫁接", category: "美甲美睫", price: 268, duration: 90, description: "自然款睫毛嫁接", suitable: "睫毛稀疏者", status: "on", bookings: 85, revenue: 22780 },
  { id: "P008", name: "皮秒祛斑", category: "光电项目", price: 1280, duration: 60, description: "皮秒激光祛斑美白", suitable: "有色斑者", status: "off", bookings: 12, revenue: 15360 },
]

export const projectCategories = ["面部护理", "身体护理", "光电项目", "美甲美睫"]

// ==========================================
// Order Management Data
// ==========================================

export type OrderStatus = "pending" | "confirmed" | "verified" | "cancelled" | "exception"

export interface Order {
  id: string
  customerName: string
  beauticianName: string
  projectName: string
  date: string
  time: string
  price: number
  status: OrderStatus
  note: string
  createdAt: string
}

export const ordersData: Order[] = [
  { id: "O001", customerName: "张晓丽", beauticianName: "小美", projectName: "深层清洁补水护理", date: "2024-01-16", time: "10:00", price: 298, status: "confirmed", note: "", createdAt: "2024-01-14" },
  { id: "O002", customerName: "李美华", beauticianName: "小丽", projectName: "肩颈舒缓按摩", date: "2024-01-16", time: "14:00", price: 198, status: "pending", note: "首次体验", createdAt: "2024-01-15" },
  { id: "O003", customerName: "王芳", beauticianName: "小芳", projectName: "美甲基础款", date: "2024-01-16", time: "16:00", price: 128, status: "confirmed", note: "", createdAt: "2024-01-14" },
  { id: "O004", customerName: "刘洋", beauticianName: "小美", projectName: "光子嫩肤疗程", date: "2024-01-17", time: "10:00", price: 398, status: "pending", note: "VIP客户", createdAt: "2024-01-15" },
  { id: "O005", customerName: "赵小红", beauticianName: "小薇", projectName: "全身SPA护理", date: "2024-01-15", time: "15:00", price: 498, status: "verified", note: "", createdAt: "2024-01-10" },
  { id: "O006", customerName: "孙丽娟", beauticianName: "小丽", projectName: "玻尿酸深层导入", date: "2024-01-17", time: "11:00", price: 398, status: "confirmed", note: "", createdAt: "2024-01-14" },
  { id: "O007", customerName: "吴敏", beauticianName: "小芳", projectName: "深层清洁补水护理", date: "2024-01-15", time: "09:00", price: 298, status: "cancelled", note: "客户临时取消", createdAt: "2024-01-13" },
  { id: "O008", customerName: "周雪", beauticianName: "小美", projectName: "光子嫩肤疗程", date: "2024-01-16", time: "13:00", price: 398, status: "exception", note: "美容师请假，需调换", createdAt: "2024-01-14" },
  { id: "O009", customerName: "郑雅琪", beauticianName: "小芳", projectName: "睫毛嫁接", date: "2024-01-17", time: "15:00", price: 268, status: "pending", note: "", createdAt: "2024-01-16" },
  { id: "O010", customerName: "陈静", beauticianName: "小薇", projectName: "肩颈舒缓按摩", date: "2024-01-18", time: "10:00", price: 198, status: "pending", note: "沉睡客户唤醒", createdAt: "2024-01-16" },
]

export const verificationRecords = [
  { id: "V001", orderId: "O005", customerName: "赵小红", beauticianName: "小薇", projectName: "全身SPA护理", verifiedAt: "2024-01-15 16:45", verifiedBy: "管理员", amount: 498 },
  { id: "V002", orderId: "O001", customerName: "张晓丽", beauticianName: "小美", projectName: "深层清洁补水护理", verifiedAt: "2024-01-16 11:10", verifiedBy: "管理员", amount: 298 },
  { id: "V003", orderId: "O003", customerName: "王芳", beauticianName: "小芳", projectName: "美甲基础款", verifiedAt: "2024-01-16 16:50", verifiedBy: "管理员", amount: 128 },
]

// ==========================================
// Activities & Coupons Data
// ==========================================

export interface Activity {
  id: string
  title: string
  type: "discount" | "gift" | "combo" | "limited"
  startDate: string
  endDate: string
  description: string
  status: "active" | "upcoming" | "ended"
  participants: number
  revenue: number
}

export const activitiesData: Activity[] = [
  { id: "A001", title: "新年焕新颜", type: "discount", startDate: "2024-01-01", endDate: "2024-01-31", description: "全场面部护理8折优惠", status: "active", participants: 186, revenue: 45200 },
  { id: "A002", title: "情人节特惠", type: "combo", startDate: "2024-02-01", endDate: "2024-02-14", description: "情侣套餐买一送一", status: "upcoming", participants: 0, revenue: 0 },
  { id: "A003", title: "会员积分兑换", type: "gift", startDate: "2024-01-01", endDate: "2024-03-31", description: "积分兑换精美礼品", status: "active", participants: 92, revenue: 12800 },
  { id: "A004", title: "限时秒杀", type: "limited", startDate: "2024-01-15", endDate: "2024-01-20", description: "每日10点限量秒杀", status: "active", participants: 45, revenue: 5600 },
  { id: "A005", title: "圣诞狂欢", type: "discount", startDate: "2023-12-20", endDate: "2023-12-25", description: "圣诞节全场7折", status: "ended", participants: 234, revenue: 38600 },
]

export interface Coupon {
  id: string
  code: string
  name: string
  type: "percentage" | "fixed"
  value: number
  minSpend: number
  usageLimit: number
  usageCount: number
  startDate: string
  endDate: string
  status: "active" | "expired" | "disabled"
}

export const couponsData: Coupon[] = [
  { id: "CP001", code: "NEW2024", name: "新客专享券", type: "percentage", value: 20, minSpend: 200, usageLimit: 100, usageCount: 67, startDate: "2024-01-01", endDate: "2024-03-31", status: "active" },
  { id: "CP002", code: "VIP50", name: "VIP满减券", type: "fixed", value: 50, minSpend: 500, usageLimit: 50, usageCount: 32, startDate: "2024-01-01", endDate: "2024-01-31", status: "active" },
  { id: "CP003", code: "BDAY100", name: "生日券", type: "fixed", value: 100, minSpend: 300, usageLimit: 200, usageCount: 45, startDate: "2024-01-01", endDate: "2024-12-31", status: "active" },
  { id: "CP004", code: "FLASH30", name: "限时折扣券", type: "percentage", value: 30, minSpend: 100, usageLimit: 30, usageCount: 30, startDate: "2024-01-10", endDate: "2024-01-15", status: "expired" },
  { id: "CP005", code: "RETURN20", name: "回头客券", type: "percentage", value: 15, minSpend: 150, usageLimit: 80, usageCount: 12, startDate: "2024-01-05", endDate: "2024-02-05", status: "active" },
]

// ==========================================
// Operations Analytics Data
// ==========================================

export const trafficAnalysisData = [
  { month: "8月", newCustomers: 32, returningCustomers: 120, totalVisits: 152 },
  { month: "9月", newCustomers: 28, returningCustomers: 135, totalVisits: 163 },
  { month: "10月", newCustomers: 35, returningCustomers: 142, totalVisits: 177 },
  { month: "11月", newCustomers: 22, returningCustomers: 128, totalVisits: 150 },
  { month: "12月", newCustomers: 30, returningCustomers: 150, totalVisits: 180 },
  { month: "1月", newCustomers: 24, returningCustomers: 156, totalVisits: 180 },
]

export const revenueAnalysisData = [
  { month: "8月", revenue: 98500, target: 100000, lastYear: 88000 },
  { month: "9月", revenue: 102000, target: 105000, lastYear: 92000 },
  { month: "10月", revenue: 115000, target: 110000, lastYear: 98000 },
  { month: "11月", revenue: 108000, target: 110000, lastYear: 95000 },
  { month: "12月", revenue: 125000, target: 120000, lastYear: 110000 },
  { month: "1月", revenue: 128500, target: 130000, lastYear: 115000 },
]

export const efficiencyData = [
  { name: "预约转化率", value: 78, benchmark: 75 },
  { name: "客单价", value: 285, benchmark: 260 },
  { name: "复购率", value: 68, benchmark: 60 },
  { name: "床位利用率", value: 82, benchmark: 80 },
  { name: "员工效率", value: 88, benchmark: 85 },
]

export const hourlyTrafficData = [
  { hour: "9:00", bookings: 8 },
  { hour: "10:00", bookings: 15 },
  { hour: "11:00", bookings: 22 },
  { hour: "12:00", bookings: 12 },
  { hour: "13:00", bookings: 10 },
  { hour: "14:00", bookings: 25 },
  { hour: "15:00", bookings: 28 },
  { hour: "16:00", bookings: 20 },
  { hour: "17:00", bookings: 15 },
  { hour: "18:00", bookings: 10 },
]

export const customerSourceData = [
  { name: "自然到店", value: 35, color: "#e04496" },
  { name: "微信预约", value: 28, color: "#7A8BFF" },
  { name: "老客户推荐", value: 20, color: "#4ECDC4" },
  { name: "美团/点评", value: 12, color: "#F72585" },
  { name: "抖音", value: 5, color: "#FFB347" },
]

// ==========================================
// System Settings Data
// ==========================================

export interface SystemSetting {
  id: string
  category: string
  key: string
  label: string
  value: string | number | boolean
  type: "text" | "number" | "boolean" | "select" | "time"
  description: string
}

export const systemSettings: SystemSetting[] = [
  { id: "S001", category: "booking", key: "advance_booking_days", label: "提前预约天数", value: 7, type: "number", description: "客户最多可提前多少天预约" },
  { id: "S002", category: "booking", key: "cancel_before_hours", label: "取消预约提前时间(小时)", value: 2, type: "number", description: "取消预约需提前多少小时" },
  { id: "S003", category: "booking", key: "auto_confirm", label: "自动确认预约", value: true, type: "boolean", description: "是否自动确认客户预约" },
  { id: "S004", category: "reminder", key: "remind_before_hours", label: "预约提醒时间(小时)", value: 2, type: "number", description: "预约前多少小时发送提醒" },
  { id: "S005", category: "reminder", key: "birthday_remind", label: "生日提醒", value: true, type: "boolean", description: "客户生日时发送祝福和优惠券" },
  { id: "S006", category: "salon", key: "salon_name", label: "美容院名称", value: "BeautyAI 旗舰店", type: "text", description: "美容院显示名称" },
  { id: "S007", category: "salon", key: "salon_address", label: "地址", value: "上海市静安区南京西路1266号", type: "text", description: "美容院地址" },
  { id: "S008", category: "salon", key: "business_hours_start", label: "营业开始时间", value: "09:00", type: "time", description: "每日营业开始时间" },
  { id: "S009", category: "salon", key: "business_hours_end", label: "营业结束时间", value: "19:00", type: "time", description: "每日营业结束时间" },
  { id: "S010", category: "attendance", key: "work_start_time", label: "上班时间", value: "09:00", type: "time", description: "标准上班时间" },
  { id: "S011", category: "attendance", key: "late_threshold_minutes", label: "迟到阈值(分钟)", value: 15, type: "number", description: "超过多少分钟算迟到" },
  { id: "S012", category: "payroll", key: "commission_rate", label: "提成比例(%)", value: 15, type: "number", description: "服务提成比例" },
  { id: "S013", category: "payroll", key: "performance_bonus_threshold", label: "绩效奖金门槛(元)", value: 20000, type: "number", description: "达到此业绩可获得绩效奖金" },
  { id: "S014", category: "permission", key: "admin_can_delete", label: "管理员可删除数据", value: true, type: "boolean", description: "管理员是否有删除权限" },
  { id: "S015", category: "permission", key: "staff_can_edit", label: "员工可编辑订单", value: false, type: "boolean", description: "普通员工是否有订单编辑权限" },
]

// Navigation items for sidebar
export const sidebarNavItems = [
  { id: "dashboard", label: "数据仪表盘", icon: "BarChart3" },
  { id: "customers", label: "客户管理", icon: "Users" },
  { id: "beauticians", label: "美容师管理", icon: "Sparkles" },
  { id: "projects", label: "项目管理", icon: "FolderOpen" },
  { id: "orders", label: "订单管理", icon: "ShoppingCart" },
  { id: "activities", label: "活动与优惠券", icon: "Gift" },
  { id: "analytics", label: "运营分析", icon: "TrendingUp" },
  { id: "settings", label: "系统设置", icon: "Settings" },
]
