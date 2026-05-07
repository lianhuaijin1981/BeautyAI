import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { SystemSetting, Prisma } from '@prisma/client';
import { CreateSettingDto } from './dto/create-setting.dto';
import { UpdateSettingDto } from './dto/update-setting.dto';
import { QuerySettingDto, BatchUpdateSettingDto } from './dto/query-setting.dto';
import { SettingListResponseDto, BatchUpdateResponseDto, SettingResponseDto } from './dto/setting.response.dto';

@Injectable()
export class SettingsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * 获取所有设置（按 group 分组）
   */
  async findAll(query?: QuerySettingDto): Promise<SettingListResponseDto> {
    const { group, keyword } = query || {};
    const where: Prisma.SystemSettingWhereInput = {};

    if (group) where.group = group;
    if (keyword) {
      where.OR = [
        { key: { contains: keyword, mode: 'insensitive' } },
        { desc: { contains: keyword, mode: 'insensitive' } },
      ];
    }

    const settings = await this.prisma.systemSetting.findMany({ where });

    // 按 group 分组
    const grouped: Record<string, SettingResponseDto[]> = {};
    for (const s of settings) {
      if (!grouped[s.group]) grouped[s.group] = [];
      grouped[s.group].push(s);
    }

    return { settings: grouped, total: settings.length };
  }

  /**
   * 获取单个设置
   */
  async findOne(key: string): Promise<SystemSetting> {
    const setting = await this.prisma.systemSetting.findUnique({ where: { key } });
    if (!setting) {
      throw new NotFoundException(`设置不存在: ${key}`);
    }
    return setting;
  }

  /**
   * 创建设置
   */
  async create(dto: CreateSettingDto): Promise<SystemSetting> {
    // 检查key是否已存在
    const existing = await this.prisma.systemSetting.findUnique({
      where: { key: dto.key },
    });
    if (existing) {
      throw new ConflictException(`设置键已存在: ${dto.key}`);
    }

    return this.prisma.systemSetting.create({
      data: {
        id: crypto.randomUUID(),
        key: dto.key,
        value: dto.value as any,
        group: dto.group || 'general',
        desc: dto.desc,
      },
    });
  }

  /**
   * 更新设置
   */
  async update(key: string, dto: UpdateSettingDto): Promise<SystemSetting> {
    await this.findOne(key);

    const data: Prisma.SystemSettingUpdateInput = {};
    if (dto.value !== undefined) data.value = dto.value as any;
    if (dto.group !== undefined) data.group = dto.group;
    if (dto.desc !== undefined) data.desc = dto.desc;

    return this.prisma.systemSetting.update({
      where: { key },
      data,
    });
  }

  /**
   * 删除设置
   */
  async remove(key: string): Promise<{ success: boolean }> {
    await this.findOne(key);
    await this.prisma.systemSetting.delete({ where: { key } });
    return { success: true };
  }

  /**
   * 批量更新设置
   */
  async batchUpdate(dto: BatchUpdateSettingDto): Promise<BatchUpdateResponseDto> {
    const { settings } = dto;
    if (!settings || Object.keys(settings).length === 0) {
      return { count: 0 };
    }

    let count = 0;
    const failed: string[] = [];

    for (const [key, value] of Object.entries(settings)) {
      try {
        const existing = await this.prisma.systemSetting.findUnique({ where: { key } });
        if (existing) {
          await this.prisma.systemSetting.update({
            where: { key },
            data: { value: value as any },
          });
        } else {
          await this.prisma.systemSetting.create({
            data: {
              id: crypto.randomUUID(),
              key,
              value: value as any,
              group: 'general',
            },
          });
        }
        count++;
      } catch {
        failed.push(key);
      }
    }

    return { count, failed: failed.length > 0 ? failed : undefined };
  }

  /**
   * 获取指定分组的设置
   */
  async findByGroup(group: string): Promise<SystemSetting[]> {
    return this.prisma.systemSetting.findMany({ where: { group } });
  }

  /**
   * 初始化默认设置
   */
  async initDefaultSettings(): Promise<{ count: number }> {
    const defaults = [
      { key: 'work_start_time', value: '09:00', group: 'attendance', desc: '上班时间' },
      { key: 'work_end_time', value: '18:00', group: 'attendance', desc: '下班时间' },
      { key: 'late_threshold_minutes', value: 15, group: 'attendance', desc: '迟到阈值(分钟)' },
      { key: 'performance_weights', value: { serviceCount: 30, avgRating: 30, revenue: 40 }, group: 'performance', desc: '绩效权重配置' },
      { key: 'commission_rate', value: 0.1, group: 'payroll', desc: '默认提成比例' },
      { key: 'payroll_day', value: 15, group: 'payroll', desc: '发薪日' },
      { key: 'store_name', value: 'BeautyAI 美容中心', group: 'general', desc: '门店名称' },
      { key: 'store_phone', value: '', group: 'general', desc: '门店电话' },
      { key: 'store_address', value: '', group: 'general', desc: '门店地址' },
      { key: 'booking_advance_days', value: 30, group: 'booking', desc: '可提前预约天数' },
      { key: 'cancel_threshold_hours', value: 2, group: 'booking', desc: '免费取消阈值(小时)' },
    ];

    let count = 0;
    for (const item of defaults) {
      const existing = await this.prisma.systemSetting.findUnique({
        where: { key: item.key },
      });
      if (!existing) {
        await this.prisma.systemSetting.create({
          data: {
            id: crypto.randomUUID(),
            ...item,
          },
        });
        count++;
      }
    }

    return { count };
  }
}
