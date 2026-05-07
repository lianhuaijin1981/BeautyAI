// Mock data for Client Portal

export interface ServiceItem {
  id: string;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  duration: string;
  rating: number;
  reviewCount: number;
  image: string;
  description: string;
  tags: string[];
}

export interface Beautician {
  id: string;
  name: string;
  avatar: string;
  title: string;
  rating: number;
  reviewCount: number;
  specialties: string[];
  experience: string;
  available: boolean;
  bio: string;
}

export interface TimeSlot {
  id: string;
  time: string;
  available: boolean;
}

export interface Appointment {
  id: string;
  serviceName: string;
  beauticianName: string;
  date: string;
  time: string;
  status: 'pending' | 'verified' | 'cancelled' | 'expired';
  price: number;
  duration: string;
  notes?: string;
}

export interface Coupon {
  id: string;
  title: string;
  discount: string;
  description: string;
  validUntil: string;
  claimed: boolean;
  color: string;
}

export interface SurveyQuestion {
  id: string;
  question: string;
  category: string;
}

export interface UserProfile {
  name: string;
  phone: string;
  avatar: string;
  skinType: string;
  memberLevel: string;
  points: number;
  couponCount: number;
  appointmentCount: number;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: 'appointment' | 'promotion' | 'system';
}

export interface OrderItem {
  id: string;
  serviceName: string;
  date: string;
  price: number;
  status: string;
  beautician: string;
}

// Services catalog
export const services: ServiceItem[] = [
  {
    id: 's1',
    name: '深层清洁补水护理',
    category: '护肤',
    price: 298,
    originalPrice: 398,
    duration: '90分钟',
    rating: 4.9,
    reviewCount: 328,
    image: '/service-catalog.jpg',
    description: '深层清洁毛孔，配合玻尿酸精华导入，令肌肤水润透亮',
    tags: ['人气推荐', '补水保湿'],
  },
  {
    id: 's2',
    name: '日式单根美睫',
    category: '美睫',
    price: 268,
    duration: '120分钟',
    rating: 4.8,
    reviewCount: 256,
    image: '/service-catalog.jpg',
    description: '自然仿真，根根分明，打造无辜大眼效果',
    tags: ['网红爆款'],
  },
  {
    id: 's3',
    name: '肩颈舒缓SPA',
    category: '养生',
    price: 198,
    originalPrice: 258,
    duration: '60分钟',
    rating: 4.7,
    reviewCount: 189,
    image: '/service-catalog.jpg',
    description: '专业手法疏通经络，缓解疲劳压力',
    tags: ['限时特惠'],
  },
  {
    id: 's4',
    name: '法式美甲设计',
    category: '美甲',
    price: 168,
    duration: '90分钟',
    rating: 4.8,
    reviewCount: 412,
    image: '/service-catalog.jpg',
    description: '经典法式搭配精致饰品，优雅不失时尚',
    tags: ['新品上市'],
  },
  {
    id: 's5',
    name: '水光针导入',
    category: '护肤',
    price: 598,
    originalPrice: 798,
    duration: '60分钟',
    rating: 4.9,
    reviewCount: 167,
    image: '/service-catalog.jpg',
    description: '深层补水嫩肤，改善暗沉细纹',
    tags: ['高端定制'],
  },
  {
    id: 's6',
    name: '热石理疗养生',
    category: '养生',
    price: 328,
    duration: '90分钟',
    rating: 4.6,
    reviewCount: 98,
    image: '/service-catalog.jpg',
    description: '天然火山热石配合精油按摩，温经通络',
    tags: ['会员专享'],
  },
];

// Beauticians
export const beauticians: Beautician[] = [
  {
    id: 'b1',
    name: '林小雅',
    avatar: '',
    title: '高级美容师',
    rating: 4.9,
    reviewCount: 526,
    specialties: ['护肤', '美睫'],
    experience: '8年',
    available: true,
    bio: '擅长敏感肌护理，手法轻柔细腻',
  },
  {
    id: 'b2',
    name: '陈美琳',
    avatar: '',
    title: '首席美甲师',
    rating: 4.8,
    reviewCount: 389,
    specialties: ['美甲', '美睫'],
    experience: '6年',
    available: true,
    bio: '日式美甲认证技师，设计风格多样',
  },
  {
    id: 'b3',
    name: '王诗涵',
    avatar: '',
    title: '养生理疗师',
    rating: 4.7,
    reviewCount: 267,
    specialties: ['养生', 'SPA'],
    experience: '10年',
    available: false,
    bio: '中医理疗专业背景，手法精准到位',
  },
  {
    id: 'b4',
    name: '张静怡',
    avatar: '',
    title: '高级皮肤管理师',
    rating: 4.9,
    reviewCount: 445,
    specialties: ['护肤'],
    experience: '7年',
    available: true,
    bio: '韩国皮肤科进修，专注问题性肌肤',
  },
];

// Time slots
export const generateTimeSlots = (date: string): TimeSlot[] => [
  { id: `${date}-10:00`, time: '10:00', available: true },
  { id: `${date}-10:30`, time: '10:30', available: false },
  { id: `${date}-11:00`, time: '11:00', available: true },
  { id: `${date}-11:30`, time: '11:30', available: true },
  { id: `${date}-13:00`, time: '13:00', available: false },
  { id: `${date}-13:30`, time: '13:30', available: true },
  { id: `${date}-14:00`, time: '14:00', available: true },
  { id: `${date}-14:30`, time: '14:30', available: false },
  { id: `${date}-15:00`, time: '15:00', available: true },
  { id: `${date}-15:30`, time: '15:30', available: true },
  { id: `${date}-16:00`, time: '16:00', available: false },
  { id: `${date}-16:30`, time: '16:30', available: true },
];

// Appointments
export const appointments: Appointment[] = [
  {
    id: 'a1',
    serviceName: '深层清洁补水护理',
    beauticianName: '林小雅',
    date: '2024-12-20',
    time: '14:00',
    status: 'pending',
    price: 298,
    duration: '90分钟',
    notes: '敏感肌，请使用温和产品',
  },
  {
    id: 'a2',
    serviceName: '日式单根美睫',
    beauticianName: '陈美琳',
    date: '2024-12-15',
    time: '10:00',
    status: 'verified',
    price: 268,
    duration: '120分钟',
  },
  {
    id: 'a3',
    serviceName: '肩颈舒缓SPA',
    beauticianName: '王诗涵',
    date: '2024-11-28',
    time: '15:30',
    status: 'expired',
    price: 198,
    duration: '60分钟',
  },
  {
    id: 'a4',
    serviceName: '法式美甲设计',
    beauticianName: '陈美琳',
    date: '2024-12-18',
    time: '11:00',
    status: 'cancelled',
    price: 168,
    duration: '90分钟',
    notes: '临时有事取消',
  },
];

// Coupons
export const coupons: Coupon[] = [
  {
    id: 'c1',
    title: '新客专享',
    discount: '5折',
    description: '首单立享5折优惠，最高减免200元',
    validUntil: '2024-12-31',
    claimed: false,
    color: 'from-[#e04496] to-[#FF9FDF]',
  },
  {
    id: 'c2',
    title: '会员日特惠',
    discount: '8折',
    description: '每月8号全场8折，会员专属',
    validUntil: '2025-01-08',
    claimed: true,
    color: 'from-[#7A8BFF] to-[#AAE8FF]',
  },
  {
    id: 'c3',
    title: '满减券',
    discount: '满300减50',
    description: '消费满300元立减50元',
    validUntil: '2024-12-25',
    claimed: false,
    color: 'from-[#4ECDC4] to-[#DDFFA8]',
  },
  {
    id: 'c4',
    title: '生日礼券',
    discount: '7折',
    description: '生日当月专属护理7折优惠',
    validUntil: '2025-03-15',
    claimed: true,
    color: 'from-[#F72585] to-[#e04496]',
  },
];

// User profile
export const userProfile: UserProfile = {
  name: '小美',
  phone: '138****8888',
  avatar: '',
  skinType: '敏感肌',
  memberLevel: '金卡会员',
  points: 2580,
  couponCount: 3,
  appointmentCount: 12,
};

// Notifications
export const notifications: Notification[] = [
  {
    id: 'n1',
    title: '预约提醒',
    message: '您预约的深层清洁补水护理将在明天14:00开始，请准时到店',
    time: '2小时前',
    read: false,
    type: 'appointment',
  },
  {
    id: 'n2',
    title: '限时优惠',
    message: '双旦狂欢，全场项目8折起，快来预约吧！',
    time: '5小时前',
    read: false,
    type: 'promotion',
  },
  {
    id: 'n3',
    title: '服务评价',
    message: '您对上次的美睫服务满意吗？快来评价吧',
    time: '1天前',
    read: true,
    type: 'system',
  },
];

// Survey questions
export const surveyQuestions: SurveyQuestion[] = [
  { id: 'q1', question: '服务态度', category: 'service' },
  { id: 'q2', question: '环境卫生', category: 'environment' },
  { id: 'q3', question: '服务效果', category: 'effect' },
  { id: 'q4', question: '性价比', category: 'value' },
];

// Order history
export const orderHistory: OrderItem[] = [
  {
    id: 'o1',
    serviceName: '深层清洁补水护理',
    date: '2024-12-15',
    price: 298,
    status: '已完成',
    beautician: '林小雅',
  },
  {
    id: 'o2',
    serviceName: '日式单根美睫',
    date: '2024-12-01',
    price: 268,
    status: '已完成',
    beautician: '陈美琳',
  },
  {
    id: 'o3',
    serviceName: '肩颈舒缓SPA',
    date: '2024-11-20',
    price: 198,
    status: '已完成',
    beautician: '王诗涵',
  },
];

// Salon info
export const salonInfo = {
  name: 'BeautyAI 智能美容中心',
  address: '上海市静安区南京西路1788号1788国际中心1205室',
  phone: '021-6288-8888',
  hours: '10:00 - 21:00（周一至周日）',
  rating: 4.9,
  reviewCount: 2300,
};

// Service categories
export const serviceCategories = ['全部', '护肤', '美睫', '美甲', '养生'];

// Navigation tabs for mobile simulation
export const navTabs = [
  { id: 'home', label: '首页', icon: 'Home' },
  { id: 'booking', label: '预约', icon: 'Calendar' },
  { id: 'profile', label: '我的', icon: 'User' },
  { id: 'activities', label: '活动', icon: 'Gift' },
];
