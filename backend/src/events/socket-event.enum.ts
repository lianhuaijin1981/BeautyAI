/**
 * Socket.IO 事件类型定义
 * 所有实时通信事件的统一枚举
 */
export enum SocketEvent {
  // 预约相关
  NEW_APPOINTMENT = 'appointment:new',
  APPOINTMENT_CONFIRMED = 'appointment:confirmed',
  APPOINTMENT_CANCELLED = 'appointment:cancelled',
  APPOINTMENT_VERIFIED = 'appointment:verified',

  // 订单相关
  ORDER_PAID = 'order:paid',
  ORDER_REFUNDED = 'order:refunded',

  // 考勤相关
  CLOCK_IN = 'attendance:clockIn',

  // 工资相关
  PAYROLL_PAID = 'payroll:paid',

  // 优惠券相关
  COUPON_LOW_STOCK = 'coupon:lowStock',

  // 系统消息
  SYSTEM_MESSAGE = 'system:message',
}

/**
 * 房间名称常量定义
 */
export const RoomName = {
  /** 管理员房间 */
  ADMIN: 'room:admin',
  /** 美容师房间 */
  BEAUTICIAN: (beauticianId: string) => `room:beautician:${beauticianId}`,
  /** 客户房间 */
  CLIENT: (clientId: string) => `room:client:${clientId}`,
  /** 系统公告房间 */
  BROADCAST: 'room:broadcast',
} as const;

/**
 * 房间类型
 */
export type RoomType = 'ADMIN' | 'BEAUTICIAN' | 'CLIENT' | 'BROADCAST';
