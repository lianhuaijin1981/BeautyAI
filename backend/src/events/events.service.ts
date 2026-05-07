import { Injectable, Logger } from '@nestjs/common';
import { Socket } from 'socket.io';
import { EventsGateway } from './events.gateway';
import { SocketEvent, RoomName } from './socket-event.enum';

/**
 * 用户房间映射存储
 * 内存中维护 userId -> Set<room> 的映射
 */
@Injectable()
export class EventsService {
  private readonly logger = new Logger(EventsService.name);
  private readonly userRoomMap = new Map<string, Set<string>>();

  constructor(private readonly eventsGateway: EventsGateway) {}

  /**
   * 用户连接到系统时注册
   */
  registerUser(userId: string, client: Socket): void {
    // 加入用户个人房间
    const userRoom = `room:user:${userId}`;
    client.join(userRoom);
    this.logger.debug(`用户 ${userId} 注册到个人房间 ${userRoom}`);
  }

  /**
   * 用户断开时清理
   */
  unregisterUser(userId: string, client: Socket): void {
    // 清理该用户的所有房间
    const rooms = this.userRoomMap.get(userId);
    if (rooms) {
      for (const room of rooms) {
        client.leave(room);
      }
      this.userRoomMap.delete(userId);
    }
    this.logger.debug(`用户 ${userId} 已注销`);
  }

  /**
   * 用户订阅房间
   */
  subscribeUserToRoom(userId: string, room: string): boolean {
    if (!this.userRoomMap.has(userId)) {
      this.userRoomMap.set(userId, new Set());
    }

    const rooms = this.userRoomMap.get(userId)!;
    if (rooms.has(room)) {
      return false; // 已订阅
    }

    rooms.add(room);

    // 找到用户的 socket 并加入房间
    const server = this.eventsGateway.server;
    const userRoom = `room:user:${userId}`;
    const sockets = server.sockets.adapter.rooms.get(userRoom);

    if (sockets) {
      for (const socketId of sockets) {
        const socket = server.sockets.sockets.get(socketId);
        if (socket) {
          socket.join(room);
          this.logger.debug(`用户 ${userId} 加入房间 ${room}`);
        }
      }
    }

    return true;
  }

  /**
   * 用户取消订阅房间
   */
  unsubscribeUserFromRoom(userId: string, room: string): boolean {
    const rooms = this.userRoomMap.get(userId);
    if (!rooms || !rooms.has(room)) {
      return false; // 未订阅
    }

    rooms.delete(room);

    // 找到用户的 socket 并离开房间
    const server = this.eventsGateway.server;
    const userRoom = `room:user:${userId}`;
    const sockets = server.sockets.adapter.rooms.get(userRoom);

    if (sockets) {
      for (const socketId of sockets) {
        const socket = server.sockets.sockets.get(socketId);
        if (socket) {
          socket.leave(room);
          this.logger.debug(`用户 ${userId} 离开房间 ${room}`);
        }
      }
    }

    return true;
  }

  /**
   * 获取用户订阅的房间列表
   */
  getUserRooms(userId: string): string[] {
    const rooms = this.userRoomMap.get(userId);
    return rooms ? Array.from(rooms) : [];
  }

  /**
   * 向房间推送消息
   */
  emitToRoom(room: string, event: SocketEvent | string, data: any): void {
    this.eventsGateway.server.to(room).emit(event, {
      timestamp: new Date().toISOString(),
      data,
    });
    this.logger.debug(`事件 ${event} 已推送到房间 ${room}`);
  }

  /**
   * 向指定用户推送消息
   */
  emitToUser(userId: string, event: SocketEvent | string, data: any): void {
    const userRoom = `room:user:${userId}`;
    this.eventsGateway.server.to(userRoom).emit(event, {
      timestamp: new Date().toISOString(),
      data,
    });
    this.logger.debug(`事件 ${event} 已推送到用户 ${userId}`);
  }

  // ==================== 业务推送方法 ====================

  /**
   * 推送新预约通知（给管理员和美容师）
   */
  notifyNewAppointment(appointment: any): void {
    const payload = {
      appointmentId: appointment.id,
      clientId: appointment.clientId,
      clientName: appointment.client?.name,
      beauticianId: appointment.beauticianId,
      beauticianName: appointment.beautician?.name,
      serviceName: appointment.service?.name,
      date: appointment.date,
      startTime: appointment.startTime,
      endTime: appointment.endTime,
      status: appointment.status,
      createdAt: appointment.createdAt,
    };

    // 推送给管理员
    this.emitToRoom(RoomName.ADMIN, SocketEvent.NEW_APPOINTMENT, payload);

    // 推送给对应美容师
    if (appointment.beauticianId) {
      this.emitToRoom(
        RoomName.BEAUTICIAN(appointment.beauticianId),
        SocketEvent.NEW_APPOINTMENT,
        payload,
      );
    }

    this.logger.log(`新预约通知已发送: ${appointment.id}`);
  }

  /**
   * 推送预约确认通知（给客户）
   */
  notifyAppointmentConfirmed(appointment: any): void {
    const payload = {
      appointmentId: appointment.id,
      clientId: appointment.clientId,
      clientName: appointment.client?.name,
      beauticianName: appointment.beautician?.name,
      serviceName: appointment.service?.name,
      date: appointment.date,
      startTime: appointment.startTime,
      endTime: appointment.endTime,
      status: appointment.status,
    };

    // 推送给客户
    if (appointment.clientId) {
      this.emitToRoom(
        RoomName.CLIENT(appointment.clientId),
        SocketEvent.APPOINTMENT_CONFIRMED,
        payload,
      );
    }

    // 也推送给管理员
    this.emitToRoom(RoomName.ADMIN, SocketEvent.APPOINTMENT_CONFIRMED, payload);

    this.logger.log(`预约确认通知已发送: ${appointment.id}`);
  }

  /**
   * 推送预约取消通知
   */
  notifyAppointmentCancelled(appointment: any): void {
    const payload = {
      appointmentId: appointment.id,
      clientId: appointment.clientId,
      clientName: appointment.client?.name,
      beauticianId: appointment.beauticianId,
      beauticianName: appointment.beautician?.name,
      serviceName: appointment.service?.name,
      date: appointment.date,
      startTime: appointment.startTime,
      status: appointment.status,
      cancelledReason: appointment.cancelledReason,
    };

    // 推送给相关各方
    if (appointment.clientId) {
      this.emitToRoom(
        RoomName.CLIENT(appointment.clientId),
        SocketEvent.APPOINTMENT_CANCELLED,
        payload,
      );
    }
    if (appointment.beauticianId) {
      this.emitToRoom(
        RoomName.BEAUTICIAN(appointment.beauticianId),
        SocketEvent.APPOINTMENT_CANCELLED,
        payload,
      );
    }
    this.emitToRoom(RoomName.ADMIN, SocketEvent.APPOINTMENT_CANCELLED, payload);

    this.logger.log(`预约取消通知已发送: ${appointment.id}`);
  }

  /**
   * 推送预约核销通知
   */
  notifyAppointmentVerified(appointment: any): void {
    const payload = {
      appointmentId: appointment.id,
      clientId: appointment.clientId,
      clientName: appointment.client?.name,
      beauticianId: appointment.beauticianId,
      beauticianName: appointment.beautician?.name,
      serviceName: appointment.service?.name,
      verifiedAt: appointment.verifiedAt,
      status: appointment.status,
    };

    if (appointment.clientId) {
      this.emitToRoom(
        RoomName.CLIENT(appointment.clientId),
        SocketEvent.APPOINTMENT_VERIFIED,
        payload,
      );
    }
    this.emitToRoom(RoomName.ADMIN, SocketEvent.APPOINTMENT_VERIFIED, payload);

    this.logger.log(`预约核销通知已发送: ${appointment.id}`);
  }

  /**
   * 推送考勤打卡通知
   */
  notifyClockIn(attendance: any): void {
    const payload = {
      attendanceId: attendance.id,
      beauticianId: attendance.beauticianId,
      date: attendance.date,
      checkIn: attendance.checkIn,
      checkOut: attendance.checkOut,
      status: attendance.status,
      workHours: attendance.workHours,
    };

    if (attendance.beauticianId) {
      this.emitToRoom(
        RoomName.BEAUTICIAN(attendance.beauticianId),
        SocketEvent.CLOCK_IN,
        payload,
      );
    }
    this.emitToRoom(RoomName.ADMIN, SocketEvent.CLOCK_IN, payload);

    this.logger.log(`打卡通知已发送: ${attendance.id}`);
  }

  /**
   * 推送工资发放通知
   */
  notifyPayrollPaid(payroll: any): void {
    const payload = {
      payrollId: payroll.id,
      beauticianId: payroll.beauticianId,
      period: payroll.period,
      totalSalary: payroll.totalSalary,
      paidAt: payroll.paidAt,
      status: payroll.status,
    };

    if (payroll.beauticianId) {
      this.emitToRoom(
        RoomName.BEAUTICIAN(payroll.beauticianId),
        SocketEvent.PAYROLL_PAID,
        payload,
      );
    }
    this.emitToRoom(RoomName.ADMIN, SocketEvent.PAYROLL_PAID, payload);

    this.logger.log(`工资发放通知已发送: ${payroll.id}`);
  }

  /**
   * 推送优惠券库存预警
   */
  notifyLowCouponStock(coupon: any): void {
    const remainingCount = coupon.totalCount - coupon.usedCount;
    const payload = {
      couponId: coupon.id,
      name: coupon.name,
      remainingCount,
      totalCount: coupon.totalCount,
      usedCount: coupon.usedCount,
      threshold: Math.floor(coupon.totalCount * 0.1), // 10%阈值
    };

    this.emitToRoom(RoomName.ADMIN, SocketEvent.COUPON_LOW_STOCK, payload);

    this.logger.log(`优惠券库存预警已发送: ${coupon.id}, 剩余: ${remainingCount}`);
  }

  /**
   * 广播系统公告
   */
  broadcastSystemMessage(message: {
    title: string;
    content: string;
    type?: string;
    extra?: Record<string, any>;
  }): void {
    const payload = {
      title: message.title,
      content: message.content,
      type: message.type || 'info',
      extra: message.extra,
      createdAt: new Date().toISOString(),
    };

    this.emitToRoom(RoomName.BROADCAST, SocketEvent.SYSTEM_MESSAGE, payload);

    this.logger.log(`系统公告已广播: ${message.title}`);
  }
}
