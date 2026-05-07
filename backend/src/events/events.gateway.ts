import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { EventsService } from './events.service';
import { SocketEvent, RoomName } from './socket-event.enum';
import { SubscribeRoomDto, UnsubscribeRoomDto } from './dto/subscribe-room.dto';

/**
 * Socket.IO WebSocket 网关
 *
 * Namespace: /events
 * 所有实时通信的入口，处理连接、断开、房间订阅等
 */
@WebSocketGateway({
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true,
  },
  namespace: '/events',
})
export class EventsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private readonly logger = new Logger(EventsGateway.name);

  @WebSocketServer()
  server: Server;

  constructor(
    private readonly jwtService: JwtService,
    private readonly eventsService: EventsService,
  ) {}

  /**
   * 连接处理 - JWT 验证
   */
  async handleConnection(client: Socket) {
    try {
      const token = this.extractToken(client);
      if (!token) {
        this.logger.warn(`客户端 ${client.id} 连接未提供 token，断开连接`);
        client.disconnect(true);
        return;
      }

      // 验证 JWT token
      const payload = await this.jwtService.verifyAsync(token, {
        secret: process.env.JWT_SECRET || 'beautyai-secret',
      });

      // 将用户信息附加到 socket
      client.data.user = {
        userId: payload.sub,
        role: payload.role,
        name: payload.name,
      };

      // 注册用户到个人房间
      this.eventsService.registerUser(payload.sub, client);

      // 根据用户角色自动加入对应房间
      this.autoJoinRooms(client, payload.sub, payload.role);

      this.logger.log(`客户端 ${client.id} 已连接，用户: ${payload.sub}, 角色: ${payload.role}`);

      // 发送连接成功事件
      client.emit('connected', {
        success: true,
        userId: payload.sub,
        role: payload.role,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      this.logger.error(`客户端 ${client.id} JWT 验证失败: ${error.message}`);
      client.emit('error', { message: '认证失败', code: 'UNAUTHORIZED' });
      client.disconnect(true);
    }
  }

  /**
   * 断开连接处理
   */
  handleDisconnect(client: Socket) {
    const user = client.data?.user;
    if (user?.userId) {
      this.eventsService.unregisterUser(user.userId, client);
      this.logger.log(`客户端 ${client.id} 已断开，用户: ${user.userId}`);
    } else {
      this.logger.log(`匿名客户端 ${client.id} 已断开`);
    }
  }

  /**
   * 订阅房间
   */
  @SubscribeMessage('subscribe')
  handleSubscribe(
    @ConnectedSocket() client: Socket,
    @MessageBody() dto: SubscribeRoomDto,
  ) {
    const user = client.data?.user;
    if (!user?.userId) {
      return { success: false, message: '未登录' };
    }

    const room = this.resolveRoomName(dto.roomType, dto.targetId);
    const success = this.eventsService.subscribeUserToRoom(user.userId, room);

    return {
      success,
      room,
      message: success ? '订阅成功' : '已订阅该房间',
    };
  }

  /**
   * 取消订阅房间
   */
  @SubscribeMessage('unsubscribe')
  handleUnsubscribe(
    @ConnectedSocket() client: Socket,
    @MessageBody() dto: UnsubscribeRoomDto,
  ) {
    const user = client.data?.user;
    if (!user?.userId) {
      return { success: false, message: '未登录' };
    }

    const room = this.resolveRoomName(dto.roomType, dto.targetId);
    const success = this.eventsService.unsubscribeUserFromRoom(user.userId, room);

    return {
      success,
      room,
      message: success ? '取消订阅成功' : '未订阅该房间',
    };
  }

  /**
   * 获取当前用户订阅的房间列表
   */
  @SubscribeMessage('getRooms')
  handleGetRooms(@ConnectedSocket() client: Socket) {
    const user = client.data?.user;
    if (!user?.userId) {
      return { success: false, message: '未登录', rooms: [] };
    }

    const rooms = this.eventsService.getUserRooms(user.userId);
    return { success: true, rooms };
  }

  /**
   * 心跳检测
   */
  @SubscribeMessage('ping')
  handlePing(@ConnectedSocket() client: Socket) {
    return { event: 'pong', timestamp: new Date().toISOString() };
  }

  // ==================== 房间管理快捷方法 ====================

  /**
   * 加入房间
   */
  joinRoom(client: Socket, room: string): void {
    client.join(room);
    this.logger.debug(`客户端 ${client.id} 加入房间 ${room}`);
  }

  /**
   * 离开房间
   */
  leaveRoom(client: Socket, room: string): void {
    client.leave(room);
    this.logger.debug(`客户端 ${client.id} 离开房间 ${room}`);
  }

  // ==================== 私有方法 ====================

  /**
   * 从 socket 请求中提取 JWT token
   */
  private extractToken(client: Socket): string | undefined {
    // 1. 从 auth 对象中提取（Socket.IO v3+ 推荐方式）
    if (client.handshake.auth?.token) {
      return client.handshake.auth.token;
    }

    // 2. 从 query 参数中提取
    if (client.handshake.query?.token) {
      const token = client.handshake.query.token;
      return Array.isArray(token) ? token[0] : token;
    }

    // 3. 从 header 中提取
    const authHeader = client.handshake.headers.authorization;
    if (authHeader) {
      const [type, token] = authHeader.split(' ');
      if (type === 'Bearer' && token) {
        return token;
      }
    }

    return undefined;
  }

  /**
   * 根据用户角色自动加入对应房间
   */
  private autoJoinRooms(client: Socket, userId: string, role: string): void {
    switch (role) {
      case 'ADMIN':
      case 'BOSS':
      case 'MANAGER':
        this.joinRoom(client, RoomName.ADMIN);
        this.joinRoom(client, RoomName.BROADCAST);
        this.eventsService.subscribeUserToRoom(userId, RoomName.ADMIN);
        this.eventsService.subscribeUserToRoom(userId, RoomName.BROADCAST);
        break;

      case 'BEAUTICIAN':
        this.joinRoom(client, RoomName.BEAUTICIAN(userId));
        this.joinRoom(client, RoomName.BROADCAST);
        this.eventsService.subscribeUserToRoom(userId, RoomName.BEAUTICIAN(userId));
        this.eventsService.subscribeUserToRoom(userId, RoomName.BROADCAST);
        break;

      case 'CLIENT':
        this.joinRoom(client, RoomName.CLIENT(userId));
        this.joinRoom(client, RoomName.BROADCAST);
        this.eventsService.subscribeUserToRoom(userId, RoomName.CLIENT(userId));
        this.eventsService.subscribeUserToRoom(userId, RoomName.BROADCAST);
        break;

      default:
        this.joinRoom(client, RoomName.BROADCAST);
        this.eventsService.subscribeUserToRoom(userId, RoomName.BROADCAST);
        break;
    }
  }

  /**
   * 解析房间名称
   */
  private resolveRoomName(roomType: string, targetId?: string): string {
    switch (roomType) {
      case 'ADMIN':
        return RoomName.ADMIN;
      case 'BEAUTICIAN':
        if (!targetId) throw new Error('BEAUTICIAN 房间需要 targetId');
        return RoomName.BEAUTICIAN(targetId);
      case 'CLIENT':
        if (!targetId) throw new Error('CLIENT 房间需要 targetId');
        return RoomName.CLIENT(targetId);
      case 'BROADCAST':
        return RoomName.BROADCAST;
      default:
        throw new Error(`未知的房间类型: ${roomType}`);
    }
  }
}
