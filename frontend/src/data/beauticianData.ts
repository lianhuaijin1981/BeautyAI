// Beautician Portal Mock Data
// This file contains all realistic mock data for the beautician/staff work interface

export interface Appointment {
  id: string;
  clientName: string;
  clientAvatar: string;
  service: string;
  time: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  duration: string;
  notes?: string;
}

export interface ScheduleSlot {
  day: string;
  date: string;
  slots: {
    time: string;
    status: 'available' | 'booked' | 'rest' | 'requested';
    client?: string;
    service?: string;
  }[];
}

export interface Order {
  id: string;
  clientName: string;
  clientPhone: string;
  service: string;
  time: string;
  date: string;
  status: 'pending' | 'confirmed' | 'verified' | 'cancelled';
  amount: number;
  notes?: string;
  rejectReason?: string;
}

export interface ClientRecord {
  id: string;
  name: string;
  avatar: string;
  skinType: string;
  allergies: string[];
  preferences: string[];
  lastVisit: string;
  totalVisits: number;
  notes: {
    date: string;
    content: string;
    service: string;
  }[];
}

export interface AttendanceRecord {
  date: string;
  clockIn: string;
  clockOut: string | null;
  status: 'normal' | 'late' | 'earlyLeave' | 'absent' | 'leave';
  location: string;
}

export interface ExceptionRequest {
  id: string;
  type: 'leave' | 'makeupClock' | 'overtime';
  date: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: string;
}

export interface PerformanceData {
  month: string;
  score: number;
  grade: string;
  serviceCount: number;
  customerRating: number;
  revenue: number;
  target: number;
}

export interface SalaryRecord {
  month: string;
  baseSalary: number;
  performanceBonus: number;
  commission: number;
  deductions: number;
  total: number;
  paidAt: string;
  details: {
    label: string;
    amount: number;
    type: 'income' | 'deduction';
  }[];
}

export interface CustomerReview {
  id: string;
  customerName: string;
  avatar: string;
  rating: number;
  content: string;
  date: string;
  service: string;
  reply?: string;
}

export interface Notification {
  id: string;
  type: 'newOrder' | 'scheduleChange' | 'system' | 'review';
  title: string;
  message: string;
  time: string;
  read: boolean;
}

// Today's appointments
export const todayAppointments: Appointment[] = [
  {
    id: 'apt-001',
    clientName: '张女士',
    clientAvatar: '',
    service: '深层清洁补水护理',
    time: '09:30',
    status: 'confirmed',
    duration: '90分钟',
    notes: '敏感肌，使用温和产品',
  },
  {
    id: 'apt-002',
    clientName: '李女士',
    clientAvatar: '',
    service: '射频紧致提升',
    time: '11:00',
    status: 'confirmed',
    duration: '120分钟',
  },
  {
    id: 'apt-003',
    clientName: '王女士',
    clientAvatar: '',
    service: '水光针护理',
    time: '14:00',
    status: 'pending',
    duration: '60分钟',
  },
  {
    id: 'apt-004',
    clientName: '陈女士',
    clientAvatar: '',
    service: '面部SPA按摩',
    time: '15:30',
    status: 'pending',
    duration: '75分钟',
    notes: '偏好较重按摩手法',
  },
  {
    id: 'apt-005',
    clientName: '赵女士',
    clientAvatar: '',
    service: '美白嫩肤护理',
    time: '17:00',
    status: 'confirmed',
    duration: '90分钟',
  },
];

// Weekly schedule
export const weeklySchedule: ScheduleSlot[] = [
  {
    day: '周一',
    date: '05/12',
    slots: [
      { time: '09:00-12:00', status: 'booked', client: '张女士', service: '深层清洁' },
      { time: '12:00-13:00', status: 'rest' },
      { time: '13:00-15:00', status: 'booked', client: '李女士', service: '射频紧致' },
      { time: '15:00-18:00', status: 'available' },
    ],
  },
  {
    day: '周二',
    date: '05/13',
    slots: [
      { time: '09:00-11:00', status: 'available' },
      { time: '11:00-12:00', status: 'rest' },
      { time: '12:00-14:00', status: 'booked', client: '王女士', service: '水光针' },
      { time: '14:00-18:00', status: 'available' },
    ],
  },
  {
    day: '周三',
    date: '05/14',
    slots: [
      { time: '09:00-10:30', status: 'booked', client: '陈女士', service: '面部SPA' },
      { time: '10:30-12:00', status: 'booked', client: '赵女士', service: '美白嫩肤' },
      { time: '12:00-13:00', status: 'rest' },
      { time: '13:00-15:00', status: 'requested' },
      { time: '15:00-18:00', status: 'available' },
    ],
  },
  {
    day: '周四',
    date: '05/15',
    slots: [
      { time: '09:00-12:00', status: 'available' },
      { time: '12:00-13:00', status: 'rest' },
      { time: '13:00-16:00', status: 'booked', client: '刘女士', service: '抗衰老护理' },
      { time: '16:00-18:00', status: 'available' },
    ],
  },
  {
    day: '周五',
    date: '05/16',
    slots: [
      { time: '09:00-11:00', status: 'booked', client: '孙女士', service: '祛痘护理' },
      { time: '11:00-12:00', status: 'rest' },
      { time: '12:00-14:00', status: 'available' },
      { time: '14:00-17:00', status: 'booked', client: '周女士', service: '全身SPA' },
      { time: '17:00-18:00', status: 'available' },
    ],
  },
  {
    day: '周六',
    date: '05/17',
    slots: [
      { time: '09:00-12:00', status: 'booked', client: '吴女士', service: '新娘护理' },
      { time: '12:00-13:00', status: 'rest' },
      { time: '13:00-18:00', status: 'booked', client: '郑女士', service: '豪华套餐' },
    ],
  },
  {
    day: '周日',
    date: '05/18',
    slots: [
      { time: '全天', status: 'rest' },
    ],
  },
];

// Orders
export const orders: Order[] = [
  {
    id: 'ord-001',
    clientName: '张女士',
    clientPhone: '138****8888',
    service: '深层清洁补水护理',
    time: '09:30',
    date: '2024-05-12',
    status: 'confirmed',
    amount: 598,
  },
  {
    id: 'ord-002',
    clientName: '李女士',
    clientPhone: '139****6666',
    service: '射频紧致提升',
    time: '11:00',
    date: '2024-05-12',
    status: 'confirmed',
    amount: 1280,
  },
  {
    id: 'ord-003',
    clientName: '王女士',
    clientPhone: '137****5555',
    service: '水光针护理',
    time: '14:00',
    date: '2024-05-12',
    status: 'pending',
    amount: 880,
    notes: '首次体验，需皮肤测试',
  },
  {
    id: 'ord-004',
    clientName: '陈女士',
    clientPhone: '136****4444',
    service: '面部SPA按摩',
    time: '15:30',
    date: '2024-05-12',
    status: 'pending',
    amount: 398,
  },
  {
    id: 'ord-005',
    clientName: '赵女士',
    clientPhone: '135****3333',
    service: '美白嫩肤护理',
    time: '17:00',
    date: '2024-05-12',
    status: 'confirmed',
    amount: 756,
  },
  {
    id: 'ord-006',
    clientName: '刘女士',
    clientPhone: '134****2222',
    service: '抗衰老护理',
    time: '10:00',
    date: '2024-05-11',
    status: 'verified',
    amount: 1580,
  },
  {
    id: 'ord-007',
    clientName: '孙女士',
    clientPhone: '133****1111',
    service: '祛痘护理',
    time: '14:30',
    date: '2024-05-11',
    status: 'cancelled',
    amount: 468,
    rejectReason: '客户临时有事',
  },
];

// Client records
export const clientRecords: ClientRecord[] = [
  {
    id: 'cli-001',
    name: '张女士',
    avatar: '',
    skinType: '敏感肌',
    allergies: ['酒精', '果酸'],
    preferences: ['温和手法', '无香产品'],
    lastVisit: '2024-05-12',
    totalVisits: 12,
    notes: [
      { date: '2024-05-12', content: '皮肤状态良好，T区略油。建议使用控油精华。', service: '深层清洁' },
      { date: '2024-04-28', content: '轻微泛红，减少按摩力度。对产品无不适反应。', service: '补水保湿' },
      { date: '2024-04-15', content: '肤色提亮明显，客户反馈满意。', service: '美白护理' },
    ],
  },
  {
    id: 'cli-002',
    name: '李女士',
    avatar: '',
    skinType: '干性肌',
    allergies: [],
    preferences: ['滋润型产品', '热石按摩'],
    lastVisit: '2024-05-12',
    totalVisits: 8,
    notes: [
      { date: '2024-05-12', content: '法令纹有所改善，下颌线提升明显。', service: '射频紧致' },
      { date: '2024-04-25', content: '皮肤含水量提升，后续护理建议加强保湿。', service: '水光针' },
    ],
  },
  {
    id: 'cli-003',
    name: '王女士',
    avatar: '',
    skinType: '混合肌',
    allergies: ['薰衣草精油'],
    preferences: ['清爽质地', '去角质护理'],
    lastVisit: '2024-05-10',
    totalVisits: 5,
    notes: [
      { date: '2024-05-10', content: '首次体验水光针，需观察24小时反应。', service: '水光针' },
      { date: '2024-04-20', content: '毛孔粗大有所改善，建议定期清洁。', service: '深层清洁' },
    ],
  },
  {
    id: 'cli-004',
    name: '陈女士',
    avatar: '',
    skinType: '油性肌',
    allergies: [],
    preferences: ['深层清洁', '较重按摩手法'],
    lastVisit: '2024-05-08',
    totalVisits: 15,
    notes: [
      { date: '2024-05-08', content: '客户偏好较重手法，肩颈部位重点放松。', service: '面部SPA' },
      { date: '2024-04-22', content: '黑头明显减少，皮肤出油量控制良好。', service: '祛痘护理' },
    ],
  },
];

// Attendance records
export const attendanceRecords: AttendanceRecord[] = [
  { date: '2024-05-12', clockIn: '08:52', clockOut: null, status: 'normal', location: '店面前台' },
  { date: '2024-05-11', clockIn: '08:45', clockOut: '18:05', status: 'normal', location: '店面前台' },
  { date: '2024-05-10', clockIn: '09:05', clockOut: '18:10', status: 'late', location: '店面前台' },
  { date: '2024-05-09', clockIn: '08:50', clockOut: '17:30', status: 'earlyLeave', location: '店面前台' },
  { date: '2024-05-08', clockIn: '08:48', clockOut: '18:00', status: 'normal', location: '店面前台' },
  { date: '2024-05-07', clockIn: '08:55', clockOut: '18:15', status: 'normal', location: '店面前台' },
  { date: '2024-05-06', clockIn: '09:02', clockOut: '18:00', status: 'late', location: '店面前台' },
];

// Exception requests
export const exceptionRequests: ExceptionRequest[] = [
  {
    id: 'exc-001',
    type: 'leave',
    date: '2024-05-15',
    reason: '家中有事，需请假一天',
    status: 'pending',
    submittedAt: '2024-05-12 09:30',
  },
  {
    id: 'exc-002',
    type: 'makeupClock',
    date: '2024-05-10',
    reason: '手机没电导致漏打卡',
    status: 'approved',
    submittedAt: '2024-05-10 09:30',
  },
  {
    id: 'exc-003',
    type: 'overtime',
    date: '2024-05-08',
    reason: '客户预约延迟，服务到较晚',
    status: 'approved',
    submittedAt: '2024-05-08 19:00',
  },
  {
    id: 'exc-004',
    type: 'leave',
    date: '2024-05-20',
    reason: '病假，感冒发烧',
    status: 'pending',
    submittedAt: '2024-05-11 20:00',
  },
];

// Performance data (6 months)
export const performanceHistory: PerformanceData[] = [
  { month: '2024-04', score: 95, grade: 'A', serviceCount: 68, customerRating: 4.9, revenue: 32500, target: 30000 },
  { month: '2024-03', score: 88, grade: 'B+', serviceCount: 62, customerRating: 4.7, revenue: 28600, target: 28000 },
  { month: '2024-02', score: 92, grade: 'A-', serviceCount: 55, customerRating: 4.8, revenue: 26100, target: 25000 },
  { month: '2024-01', score: 85, grade: 'B+', serviceCount: 58, customerRating: 4.6, revenue: 24800, target: 26000 },
  { month: '2023-12', score: 90, grade: 'A-', serviceCount: 72, customerRating: 4.8, revenue: 31200, target: 30000 },
  { month: '2023-11', score: 87, grade: 'B+', serviceCount: 65, customerRating: 4.7, revenue: 27800, target: 28000 },
];

// Current month performance
export const currentPerformance: PerformanceData = {
  month: '2024-05',
  score: 92,
  grade: 'A',
  serviceCount: 32,
  customerRating: 4.8,
  revenue: 15800,
  target: 30000,
};

// Salary records
export const salaryRecords: SalaryRecord[] = [
  {
    month: '2024-04',
    baseSalary: 5000,
    performanceBonus: 1200,
    commission: 1950,
    deductions: 200,
    total: 7950,
    paidAt: '2024-05-05',
    details: [
      { label: '基本工资', amount: 5000, type: 'income' },
      { label: '绩效奖金（A级）', amount: 1200, type: 'income' },
      { label: '服务提成（68单）', amount: 1950, type: 'income' },
      { label: '迟到扣款', amount: -200, type: 'deduction' },
    ],
  },
  {
    month: '2024-03',
    baseSalary: 5000,
    performanceBonus: 900,
    commission: 1680,
    deductions: 100,
    total: 7480,
    paidAt: '2024-04-05',
    details: [
      { label: '基本工资', amount: 5000, type: 'income' },
      { label: '绩效奖金（B+级）', amount: 900, type: 'income' },
      { label: '服务提成（62单）', amount: 1680, type: 'income' },
      { label: '请假扣款', amount: -100, type: 'deduction' },
    ],
  },
  {
    month: '2024-02',
    baseSalary: 5000,
    performanceBonus: 1100,
    commission: 1450,
    deductions: 0,
    total: 7550,
    paidAt: '2024-03-05',
    details: [
      { label: '基本工资', amount: 5000, type: 'income' },
      { label: '绩效奖金（A-级）', amount: 1100, type: 'income' },
      { label: '服务提成（55单）', amount: 1450, type: 'income' },
    ],
  },
  {
    month: '2024-01',
    baseSalary: 5000,
    performanceBonus: 800,
    commission: 1520,
    deductions: 300,
    total: 7020,
    paidAt: '2024-02-05',
    details: [
      { label: '基本工资', amount: 5000, type: 'income' },
      { label: '绩效奖金（B+级）', amount: 800, type: 'income' },
      { label: '服务提成（58单）', amount: 1520, type: 'income' },
      { label: '绩效扣款', amount: -300, type: 'deduction' },
    ],
  },
];

// Customer reviews
export const customerReviews: CustomerReview[] = [
  {
    id: 'rev-001',
    customerName: '张女士',
    avatar: '',
    rating: 5,
    content: '小雅服务非常专业，按摩手法很舒服，下次还来找她。整个护理过程非常放松，皮肤状态明显改善了。',
    date: '2024-05-10',
    service: '深层清洁补水护理',
  },
  {
    id: 'rev-002',
    customerName: '李女士',
    avatar: '',
    rating: 5,
    content: '环境很好，小雅很细心，会根据我的肤质推荐合适的项目。射频紧致效果很明显，法令纹淡了好多。',
    date: '2024-05-08',
    service: '射频紧致提升',
  },
  {
    id: 'rev-003',
    customerName: '王女士',
    avatar: '',
    rating: 4,
    content: '整体不错，希望能再多一些护肤建议。手法很专业，就是沟通时间可以更长一些。',
    date: '2024-05-05',
    service: '水光针护理',
  },
  {
    id: 'rev-004',
    customerName: '陈女士',
    avatar: '',
    rating: 5,
    content: '小雅的SPA按摩技术一流，每次来都感觉身心得到了彻底的放松。强烈推荐！',
    date: '2024-04-28',
    service: '面部SPA按摩',
  },
  {
    id: 'rev-005',
    customerName: '赵女士',
    avatar: '',
    rating: 5,
    content: '美白效果很明显，坚持做了一段时间，肤色均匀了很多。小雅很专业，值得信赖。',
    date: '2024-04-20',
    service: '美白嫩肤护理',
  },
];

// Notifications
export const notifications: Notification[] = [
  {
    id: 'notif-001',
    type: 'newOrder',
    title: '新预约通知',
    message: '王女士预约了5月12日 14:00 的水光针护理',
    time: '10分钟前',
    read: false,
  },
  {
    id: 'notif-002',
    type: 'newOrder',
    title: '新预约通知',
    message: '陈女士预约了5月12日 15:30 的面部SPA按摩',
    time: '30分钟前',
    read: false,
  },
  {
    id: 'notif-003',
    type: 'scheduleChange',
    title: '排班调整',
    message: '您提交的5月15日调休申请已审核通过',
    time: '1小时前',
    read: true,
  },
  {
    id: 'notif-004',
    type: 'review',
    title: '新评价提醒',
    message: '王女士给您留下了4星评价，快去查看吧',
    time: '2小时前',
    read: false,
  },
];

// Beautician profile
export const beauticianProfile = {
  name: '小雅',
  avatar: '',
  title: '高级美容师',
  employeeId: 'BEA-2023-008',
  phone: '138****6666',
  email: 'xiaoya@beautyai.com',
  joinDate: '2023-03-15',
  specialty: ['面部护理', 'SPA按摩', '抗衰管理'],
  certificates: ['高级美容师资格证', 'SPA理疗师证', '皮肤管理师证'],
  bio: '拥有5年美容行业经验，擅长面部护理和身体SPA，服务客户超2000人次，客户满意度98%。',
};

// Summary stats for dashboard
export const dashboardStats = {
  todayAppointments: 5,
  pendingConfirmations: 2,
  todayRevenue: 2850,
  monthlyRevenue: 15800,
  monthlyTarget: 30000,
  clockInTime: '08:52',
  attendanceStatus: 'normal' as const,
  pendingReviews: 1,
  monthlyPerformance: 92,
  performanceGrade: 'A',
  thisMonthServices: 32,
  customerSatisfaction: 4.8,
};
