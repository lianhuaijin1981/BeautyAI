// npx prisma db seed
// 运行方式：在 backend 目录下执行 npx prisma db seed
// 需要先安装依赖：npm install bcryptjs && npm install -D @types/bcryptjs

import {
  PrismaClient,
  Role,
  AppointmentStatus,
  OrderStatus,
  CouponType,
  AttendanceStatus,
  PayrollStatus,
  SurveyStatus,
  ActivityType,
  RiskLevel,
  AiDecisionType,
  Prisma,
} from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

// 辅助函数：生成随机日期范围内的时间
function randomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

// 辅助函数：随机选择数组元素
function randomPick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

// 辅助函数：生成范围内的随机整数
function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// 密码哈希（统一密码 123456）
const PASSWORD = bcrypt.hashSync('123456', 12);

async function clearData() {
  console.log('🧹 清空现有数据...');
  // 按依赖关系逆序删除
  await prisma.aiDecision.deleteMany({});
  await prisma.systemSetting.deleteMany({});
  await prisma.churnRisk.deleteMany({});
  await prisma.survey.deleteMany({});
  await prisma.payroll.deleteMany({});
  await prisma.performance.deleteMany({});
  await prisma.attendance.deleteMany({});
  await prisma.review.deleteMany({});
  await prisma.order.deleteMany({});
  await prisma.appointment.deleteMany({});
  await prisma.schedule.deleteMany({});
  await prisma.coupon.deleteMany({});
  await prisma.activity.deleteMany({});
  await prisma.service.deleteMany({});
  await prisma.client.deleteMany({});
  await prisma.beautician.deleteMany({});
  await prisma.user.deleteMany({});
  console.log('✅ 数据清空完成');
}

async function main() {
  console.log('🌱 开始 seed 数据...');

  // ===== 1. 清空数据 =====
  await clearData();

  // ===== 2. 创建用户 + 角色档案 =====
  console.log('👥 创建用户...');

  // 15 个用户
  const usersData = [
    // 8 个客户 CLIENT
    { phone: '13800138001', name: '王晓丽', role: Role.CLIENT },
    { phone: '13800138002', name: '李雨萱', role: Role.CLIENT },
    { phone: '13800138003', name: '张婷婷', role: Role.CLIENT },
    { phone: '13800138004', name: '刘思琪', role: Role.CLIENT },
    { phone: '13800138005', name: '陈静怡', role: Role.CLIENT },
    { phone: '13800138006', name: '赵雅雯', role: Role.CLIENT },
    { phone: '13800138007', name: '黄梦洁', role: Role.CLIENT },
    { phone: '13800138008', name: '周欣怡', role: Role.CLIENT },
    // 4 个美容师 BEAUTICIAN
    { phone: '13900139001', name: '林小婉', role: Role.BEAUTICIAN },
    { phone: '13900139002', name: '苏雅琴', role: Role.BEAUTICIAN },
    { phone: '13900139003', name: '何美琳', role: Role.BEAUTICIAN },
    { phone: '13900139004', name: '谢佳怡', role: Role.BEAUTICIAN },
    // 1 管理员 ADMIN
    { phone: '13000130001', name: '管理员', role: Role.ADMIN },
    // 1 老板 BOSS
    { phone: '13100131001', name: '钱总', role: Role.BOSS },
    // 1 测试账号（CLIENT 角色）
    { phone: '19999999999', name: '测试账号', role: Role.CLIENT },
  ];

  const createdUsers = await prisma.$transaction(
    usersData.map((u) =>
      prisma.user.create({
        data: {
          phone: u.phone,
          password: PASSWORD,
          name: u.name,
          role: u.role,
        },
      })
    )
  );
  console.log(`✅ 创建 ${createdUsers.length} 个用户`);

  // 分离用户ID
  const clientUsers = createdUsers.filter((u) => u.role === Role.CLIENT);
  const beauticianUsers = createdUsers.filter((u) => u.role === Role.BEAUTICIAN);

  // 创建 8 个客户档案（对应前8个 CLIENT 用户）
  console.log('📋 创建客户档案...');
  const clientProfilesData = [
    {
      userId: clientUsers[0].id,
      realName: '王晓丽',
      skinType: '干性',
      allergies: '无',
      memberLevel: 2,
      totalSpent: 8650.0,
      visitCount: 18,
      tags: '老客,VIP',
      notes: '偏好深层补水项目，对精油品牌有要求',
    },
    {
      userId: clientUsers[1].id,
      realName: '李雨萱',
      skinType: '油性',
      allergies: '酒精过敏',
      memberLevel: 1,
      totalSpent: 3200.0,
      visitCount: 7,
      tags: '新客',
      notes: '关注控油祛痘，工作压力大导致皮肤问题',
    },
    {
      userId: clientUsers[2].id,
      realName: '张婷婷',
      skinType: '混合性',
      allergies: '无',
      memberLevel: 3,
      totalSpent: 15200.0,
      visitCount: 35,
      tags: 'VIP,老客',
      notes: '白金会员，每月固定来两次，喜欢高端护理',
    },
    {
      userId: clientUsers[3].id,
      realName: '刘思琪',
      skinType: '敏感性',
      allergies: '花粉过敏,部分化学成分',
      memberLevel: 1,
      totalSpent: 1580.0,
      visitCount: 3,
      tags: '新客',
      notes: '敏感肌，需要温和护理方案',
    },
    {
      userId: clientUsers[4].id,
      realName: '陈静怡',
      skinType: '干性',
      allergies: '无',
      memberLevel: 2,
      totalSpent: 6800.0,
      visitCount: 14,
      tags: '老客',
      notes: '经常出差，皮肤容易干燥缺水',
    },
    {
      userId: clientUsers[5].id,
      realName: '赵雅雯',
      skinType: '混合性',
      allergies: '无',
      memberLevel: 0,
      totalSpent: 680.0,
      visitCount: 1,
      tags: '新客,沉睡客户',
      notes: '首次体验后未回访，需跟进',
    },
    {
      userId: clientUsers[6].id,
      realName: '黄梦洁',
      skinType: '油性',
      allergies: '无',
      memberLevel: 2,
      totalSpent: 9200.0,
      visitCount: 22,
      tags: 'VIP,老客',
      notes: '热衷养生项目，推荐艾灸和肩颈调理',
    },
    {
      userId: clientUsers[7].id,
      realName: '周欣怡',
      skinType: '敏感性',
      allergies: '果酸过敏',
      memberLevel: 1,
      totalSpent: 2400.0,
      visitCount: 5,
      tags: '老客',
      notes: '偏好天然有机产品，避开含果酸成分',
    },
  ];

  const createdClients = await prisma.$transaction(
    clientProfilesData.map((c) => prisma.client.create({ data: c }))
  );
  console.log(`✅ 创建 ${createdClients.length} 个客户档案`);

  // 创建 4 个美容师档案
  console.log('💆 创建美容师档案...');
  const beauticianProfilesData = [
    {
      userId: beauticianUsers[0].id,
      realName: '林小婉',
      specialties: '护肤,面部护理',
      rating: 4.9,
      experience: 8,
      baseSalary: 6000.0,
      commissionRate: 0.15,
      bio: '8年专业护肤经验，擅长敏感肌修复和深层补水护理，持有高级美容师资格证书',
    },
    {
      userId: beauticianUsers[1].id,
      realName: '苏雅琴',
      specialties: '美甲,美睫',
      rating: 4.7,
      experience: 5,
      baseSalary: 5500.0,
      commissionRate: 0.12,
      bio: '精通日式美甲和嫁接睫毛技术，曾获市级美甲大赛银奖',
    },
    {
      userId: beauticianUsers[2].id,
      realName: '何美琳',
      specialties: '养生,艾灸,推拿',
      rating: 4.8,
      experience: 10,
      baseSalary: 6500.0,
      commissionRate: 0.18,
      bio: '10年养生理疗经验，擅长艾灸调理和肩颈舒缓，中医推拿手法专业',
    },
    {
      userId: beauticianUsers[3].id,
      realName: '谢佳怡',
      specialties: '护肤,养生',
      rating: 4.5,
      experience: 3,
      baseSalary: 5000.0,
      commissionRate: 0.1,
      bio: '3年美容行业经验，综合能力强，在护肤和养生方面均有扎实功底',
    },
  ];

  const createdBeauticians = await prisma.$transaction(
    beauticianProfilesData.map((b) => prisma.beautician.create({ data: b }))
  );
  console.log(`✅ 创建 ${createdBeauticians.length} 个美容师档案`);

  // ===== 3. 创建服务项目 =====
  console.log('💅 创建服务项目...');
  const servicesData = [
    // 护肤类 (4个)
    {
      name: '深层清洁补水护理',
      category: '护肤',
      price: 298.0,
      duration: 90,
      description: '深层清洁毛孔，配合玻尿酸精华导入，适合所有肤质，尤其适合干性及混合性肌肤',
      targetAudience: '干性、混合性肌肤',
    },
    {
      name: '敏感肌舒缓修复',
      category: '护肤',
      price: 398.0,
      duration: 75,
      description: '采用温和无刺激配方，配合冷喷镇静，有效缓解泛红、干痒等敏感症状',
      targetAudience: '敏感性肌肤',
    },
    {
      name: '控油祛痘护理',
      category: '护肤',
      price: 268.0,
      duration: 60,
      description: '深层清洁油脂，茶树精华消炎杀菌，配合蓝光杀菌仪，有效改善痘痘问题',
      targetAudience: '油性、痘痘肌',
    },
    {
      name: '黄金抗衰紧致',
      category: '护肤',
      price: 1280.0,
      duration: 120,
      description: '24K金箔导入配合射频紧致，促进胶原蛋白再生，显著提升面部轮廓',
      targetAudience: '轻熟龄及熟龄肌',
    },
    // 养生类 (3个)
    {
      name: '古法艾灸调理',
      category: '养生',
      price: 198.0,
      duration: 60,
      description: '采用三年陈艾，针对肩颈、腰背、腹部等部位温灸调理，祛湿排寒',
      targetAudience: '体寒、亚健康人群',
    },
    {
      name: '全身经络疏通',
      category: '养生',
      price: 368.0,
      duration: 90,
      description: '中医推拿手法疏通经络，配合精油按摩，缓解疲劳、改善睡眠',
      targetAudience: '久坐办公族、疲劳人群',
    },
    {
      name: '草本泥灸暖宫',
      category: '养生',
      price: 258.0,
      duration: 75,
      description: '精选十几味中药材制成的泥灸，温煦子宫，调理经期不适',
      targetAudience: '女性经期调理',
    },
    // 美甲类 (3个)
    {
      name: '日式纯色美甲',
      category: '美甲',
      price: 128.0,
      duration: 60,
      description: '精选日本进口甲油胶，纯色涂抹，色泽饱满持久，包含基础修甲护理',
      targetAudience: '日常通勤、简约风格',
    },
    {
      name: '网红渐变美甲',
      category: '美甲',
      price: 198.0,
      duration: 75,
      description: '双色渐变效果，可搭配闪粉、贝壳片等装饰，打造时尚指尖艺术',
      targetAudience: '时尚潮人、社交达人',
    },
    {
      name: '高端手绘定制',
      category: '美甲',
      price: 368.0,
      duration: 120,
      description: '专业美甲师手绘定制图案，花卉、卡通、几何等任意风格均可实现',
      targetAudience: '婚礼、特殊场合定制',
    },
    // 美睫类 (2个)
    {
      name: '自然单根嫁接',
      category: '美睫',
      price: 268.0,
      duration: 90,
      description: '一根一根精细嫁接，打造宛如天生的自然睫毛效果，轻盈无负担',
      targetAudience: '日常通勤、追求自然效果',
    },
    {
      name: '浓密山茶花嫁接',
      category: '美睫',
      price: 428.0,
      duration: 120,
      description: '山茶花开花技法，打造浓密卷翘的迷人电眼效果，持久度可达4-6周',
      targetAudience: '派对、约会、追求浓密效果',
    },
  ];

  const createdServices = await prisma.$transaction(
    servicesData.map((s) => prisma.service.create({ data: s }))
  );
  console.log(`✅ 创建 ${createdServices.length} 个服务项目`);

  // ===== 4. 创建排班（每个美容师未来7天）=====
  console.log('📅 创建排班...');
  const now = new Date();
  const schedulesData: Prisma.ScheduleCreateManyInput[] = [];

  for (const beautician of createdBeauticians) {
    for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
      const date = new Date(now);
      date.setDate(date.getDate() + dayOffset);
      date.setHours(0, 0, 0, 0);

      // 每天 3-4 个时段
      const timeSlots = [
        { start: '09:00', end: '10:30', isRest: false },
        { start: '10:30', end: '12:00', isRest: false },
        { start: '12:00', end: '13:30', isRest: true },  // 休息时段
        { start: '13:30', end: '15:00', isRest: false },
        { start: '15:00', end: '16:30', isRest: false },
        { start: '16:30', end: '18:00', isRest: false },
        { start: '18:00', end: '19:30', isRest: false },
      ];

      // 随机选择 3-4 个时段
      const shuffled = [...timeSlots].sort(() => Math.random() - 0.5);
      const selectedSlots = shuffled.slice(0, randomInt(3, 4));

      for (const slot of selectedSlots) {
        const [startHour, startMin] = slot.start.split(':').map(Number);
        const [endHour, endMin] = slot.end.split(':').map(Number);
        const startTime = new Date(date);
        startTime.setHours(startHour, startMin, 0, 0);
        const endTime = new Date(date);
        endTime.setHours(endHour, endMin, 0, 0);

        schedulesData.push({
          beauticianId: beautician.id,
          date,
          startTime,
          endTime,
          isAvailable: !slot.isRest,
        });
      }
    }
  }

  const createdSchedules = await prisma.schedule.createMany({ data: schedulesData });
  console.log(`✅ 创建 ${createdSchedules.count} 条排班记录`);

  // ===== 5. 创建预约（30个）=====
  console.log('📆 创建预约...');
  const appointmentStatuses = [
    AppointmentStatus.PENDING,
    AppointmentStatus.CONFIRMED,
    AppointmentStatus.VERIFIED,
    AppointmentStatus.CANCELLED,
  ];

  const appointmentsData: Prisma.AppointmentCreateManyInput[] = [];
  for (let i = 0; i < 30; i++) {
    const client = randomPick(createdClients);
    const beautician = randomPick(createdBeauticians);
    const service = randomPick(createdServices);

    // 最近30天内的随机日期
    const daysAgo = randomInt(0, 30);
    const appDate = new Date(now);
    appDate.setDate(appDate.getDate() - daysAgo);
    appDate.setHours(randomInt(9, 18), [0, 30][randomInt(0, 1)], 0, 0);

    const status = randomPick(appointmentStatuses);

    appointmentsData.push({
      clientId: client.id,
      beauticianId: beautician.id,
      serviceId: service.id,
      date: appDate,
      status,
      note: [
        '请准备温和护理产品',
        '希望能早点结束',
        '第一次来，请多关照',
        '对精油过敏，请注意',
        '带朋友一起来',
        null,
        null,
        null,
      ][randomInt(0, 7)],
    });
  }

  const createdAppointments = await prisma.appointment.createMany({ data: appointmentsData });
  console.log(`✅ 创建 ${createdAppointments.count} 条预约`);

  // 获取刚创建的预约用于关联
  const allAppointments = await prisma.appointment.findMany();

  // ===== 6. 创建订单（25个）=====
  console.log('🧾 创建订单...');
  const orderStatuses = [
    OrderStatus.PENDING,
    OrderStatus.PAID,
    OrderStatus.COMPLETED,
    OrderStatus.REFUNDED,
  ];

  const ordersData: Prisma.OrderCreateManyInput[] = [];
  const shuffledAppointments = [...allAppointments].sort(() => Math.random() - 0.5);

  for (let i = 0; i < 25; i++) {
    const appt = shuffledAppointments[i % shuffledAppointments.length];
    const status = randomPick(orderStatuses);
    const service = createdServices.find((s) => s.id === appt.serviceId)!;

    ordersData.push({
      appointmentId: appt.id,
      clientId: appt.clientId,
      beauticianId: appt.beauticianId,
      serviceId: appt.serviceId,
      amount: service.price,
      status,
      paidAt: status === OrderStatus.PAID || status === OrderStatus.COMPLETED ? appt.date : null,
    });
  }

  const createdOrders = await prisma.order.createMany({ data: ordersData });
  console.log(`✅ 创建 ${createdOrders.count} 条订单`);

  // ===== 7. 创建评价（15个）=====
  console.log('⭐ 创建评价...');
  const reviewsData: Prisma.ReviewCreateManyInput[] = [];
  const completedAppointments = allAppointments.filter(
    (a) => a.status === AppointmentStatus.VERIFIED || a.status === AppointmentStatus.CONFIRMED
  );

  const reviewContents = [
    '服务非常好，美容师很专业，手法轻柔舒适，环境也很温馨！',
    '整体体验不错，护理效果明显，皮肤变得水润了很多，下次还会再来。',
    '很满意的体验，美容师态度亲切，没有强制推销，整个过程很放松。',
    '环境优雅安静，服务到位，项目效果超出预期，强烈推荐！',
    '第一次来体验，感觉还不错，美容师根据我的肤质推荐了合适的护理方案。',
    '手法专业，产品也很高端，做完之后脸部轮廓明显提升，物有所值。',
    '服务一般，等待时间有点长，希望下次能改善。',
    '非常棒的体验！美容师很细心，每一个细节都照顾到了，五星好评！',
    '性价比很高，效果也很明显，已经推荐给朋友了。',
    '美容师技术娴熟，按摩力度适中，整个人都轻松了很多。',
    '环境干净整洁，服务热情周到，是一个放松身心的好地方。',
    '美甲做得非常精致，颜色搭配很好看，朋友都说好看！',
    '养生项目做完之后身体暖和了很多，艾灸的效果很好。',
    '整体还可以，就是价格稍微有点贵，希望能多出一些优惠活动。',
    '非常满意！从头到尾的服务都很贴心，已经是老顾客了，会一直支持！',
  ];

  for (let i = 0; i < 15; i++) {
    const appt = randomPick(completedAppointments);
    const rating = randomInt(3, 5);

    reviewsData.push({
      appointmentId: appt.id,
      clientId: appt.clientId,
      beauticianId: appt.beauticianId,
      rating,
      content: reviewContents[i],
    });
  }

  const createdReviews = await prisma.review.createMany({ data: reviewsData });
  console.log(`✅ 创建 ${createdReviews.count} 条评价`);


  // ===== 8. 创建优惠券（6个）=====
  console.log('🎫 创建优惠券...');
  const couponsData: Prisma.CouponCreateManyInput[] = [
    {
      code: 'WELCOME2024',
      name: '新客专享8折券',
      type: CouponType.PERCENTAGE,
      value: 20,
      minSpend: 0,
      validFrom: new Date(now.getFullYear(), now.getMonth(), 1),
      validTo: new Date(now.getFullYear(), now.getMonth() + 3, 0),
      usageLimit: 100,
      usageCount: 23,
    },
    {
      code: 'SAVE50',
      name: '满300减50',
      type: CouponType.FULL_REDUCTION,
      value: 50,
      minSpend: 300,
      validFrom: new Date(now.getFullYear(), now.getMonth(), 1),
      validTo: new Date(now.getFullYear(), now.getMonth() + 2, 0),
      usageLimit: 200,
      usageCount: 87,
    },
    {
      code: 'VIP100',
      name: 'VIP会员立减100',
      type: CouponType.FIXED_AMOUNT,
      value: 100,
      minSpend: 500,
      validFrom: new Date(now.getFullYear(), now.getMonth() - 1, 1),
      validTo: new Date(now.getFullYear(), now.getMonth() + 1, 0),
      usageLimit: 50,
      usageCount: 12,
    },
    {
      code: 'SUMMER88',
      name: '夏季护肤88折',
      type: CouponType.PERCENTAGE,
      value: 12,
      minSpend: 200,
      validFrom: new Date(now.getFullYear(), 5, 1),
      validTo: new Date(now.getFullYear(), 7, 31),
      usageLimit: 150,
      usageCount: 45,
    },
    {
      code: 'BDAY200',
      name: '生日月满减200',
      type: CouponType.FULL_REDUCTION,
      value: 200,
      minSpend: 800,
      validFrom: new Date(now.getFullYear(), now.getMonth(), 1),
      validTo: new Date(now.getFullYear(), now.getMonth() + 6, 0),
      usageLimit: 30,
      usageCount: 5,
    },
    {
      code: 'NEWYEAR50',
      name: '新年特惠50元券',
      type: CouponType.FIXED_AMOUNT,
      value: 50,
      minSpend: 0,
      validFrom: new Date(now.getFullYear(), 0, 1),
      validTo: new Date(now.getFullYear(), 1, 28),
      usageLimit: 500,
      usageCount: 312,
    },
  ];

  const createdCoupons = await prisma.coupon.createMany({ data: couponsData });
  console.log(`✅ 创建 ${createdCoupons.count} 条优惠券`);

  // ===== 9. 创建活动（4个）=====
  console.log('🎉 创建活动...');
  const activitiesData = [
    {
      title: '新春焕颜季 - 全场护肤85折',
      description: '新年新气象，全场护肤项目享受85折优惠，让美丽从新年开始。会员更可享受折上折优惠！',
      type: ActivityType.DISCOUNT,
      startDate: new Date(now.getFullYear(), 0, 15),
      endDate: new Date(now.getFullYear(), 1, 15),
      discountRate: 15,
      isActive: false,
    },
    {
      title: '新客首单立减100',
      description: '首次到店的新客户，任意项目立减100元，每人限用一次。让我们用优质服务赢得您的信任！',
      type: ActivityType.NEW_CLIENT,
      startDate: new Date(now.getFullYear(), now.getMonth(), 1),
      endDate: new Date(now.getFullYear(), now.getMonth() + 2, 0),
      discountRate: 0,
      isActive: true,
    },
    {
      title: '满500减80夏季大促',
      description: '炎炎夏日，满500元立减80元，可叠加使用。护肤、养生、美甲全场参与，优惠不设上限！',
      type: ActivityType.FULL_REDUCTION,
      startDate: new Date(now.getFullYear(), 5, 1),
      endDate: new Date(now.getFullYear(), 6, 31),
      discountRate: 0,
      isActive: false,
    },
    {
      title: '会员日双倍积分',
      description: '每月8日为会员日，当天消费享受双倍积分，积分可兑换精美礼品或抵扣现金。尊贵会员，尽在会员日！',
      type: ActivityType.MEMBER_DAY,
      startDate: new Date(now.getFullYear(), now.getMonth(), 8),
      endDate: new Date(now.getFullYear(), now.getMonth(), 8),
      discountRate: 0,
      isActive: true,
    },
  ];

  const createdActivities = await prisma.activity.createMany({ data: activitiesData });
  console.log(`✅ 创建 ${createdActivities.count} 条活动`);

  // ===== 10. 创建考勤（4个美容师 x 30天 = 120条）=====
  console.log('📝 创建考勤记录...');
  const attendanceData: Prisma.AttendanceCreateManyInput[] = [];

  for (const beautician of createdBeauticians) {
    for (let dayOffset = 0; dayOffset < 30; dayOffset++) {
      const date = new Date(now);
      date.setDate(date.getDate() - dayOffset);
      date.setHours(0, 0, 0, 0);

      const status = randomPick([
        AttendanceStatus.NORMAL,
        AttendanceStatus.NORMAL,
        AttendanceStatus.NORMAL,
        AttendanceStatus.NORMAL,
        AttendanceStatus.NORMAL,
        AttendanceStatus.NORMAL,
        AttendanceStatus.NORMAL,
        AttendanceStatus.LATE,
        AttendanceStatus.EARLY_LEAVE,
        AttendanceStatus.LEAVE,
      ]);

      let checkIn: Date | null = null;
      let checkOut: Date | null = null;

      if (status === AttendanceStatus.NORMAL) {
        checkIn = new Date(date);
        checkIn.setHours(8, randomInt(45, 55), 0, 0);
        checkOut = new Date(date);
        checkOut.setHours(18, randomInt(0, 10), 0, 0);
      } else if (status === AttendanceStatus.LATE) {
        checkIn = new Date(date);
        checkIn.setHours(9, randomInt(15, 35), 0, 0);
        checkOut = new Date(date);
        checkOut.setHours(18, randomInt(0, 10), 0, 0);
      } else if (status === AttendanceStatus.EARLY_LEAVE) {
        checkIn = new Date(date);
        checkIn.setHours(8, randomInt(45, 55), 0, 0);
        checkOut = new Date(date);
        checkOut.setHours(16, randomInt(30, 45), 0, 0);
      }

      attendanceData.push({
        beauticianId: beautician.id,
        date,
        status,
        checkIn,
        checkOut,
        note:
          status === AttendanceStatus.LATE
            ? '交通拥堵迟到'
            : status === AttendanceStatus.EARLY_LEAVE
              ? '家中有事提前离开'
              : status === AttendanceStatus.LEAVE
                ? '请假'
                : null,
      });
    }
  }

  const createdAttendance = await prisma.attendance.createMany({ data: attendanceData });
  console.log(`✅ 创建 ${createdAttendance.count} 条考勤记录`);

  // ===== 11. 创建绩效（4个美容师 x 6个月 = 24条）=====
  console.log('📊 创建绩效记录...');
  const performanceData = [
    // 林小婉
    { beauticianId: createdBeauticians[0].id, month: '2024-01', score: 92, level: 'A', clientsServed: 45, revenue: 12800, notes: '表现优秀，客户满意度高' },
    { beauticianId: createdBeauticians[0].id, month: '2024-02', score: 88, level: 'B+', clientsServed: 38, revenue: 10500, notes: '春节期间客流减少' },
    { beauticianId: createdBeauticians[0].id, month: '2024-03', score: 95, level: 'A', clientsServed: 52, revenue: 15200, notes: '月度之星，推荐新品成功率高' },
    { beauticianId: createdBeauticians[0].id, month: '2024-04', score: 90, level: 'A-', clientsServed: 48, revenue: 13800, notes: '稳定发挥，客户复购率高' },
    { beauticianId: createdBeauticians[0].id, month: '2024-05', score: 93, level: 'A', clientsServed: 50, revenue: 14500, notes: '五一促销活动表现突出' },
    { beauticianId: createdBeauticians[0].id, month: '2024-06', score: 91, level: 'A-', clientsServed: 47, revenue: 13200, notes: '整体表现良好' },
    // 苏雅琴
    { beauticianId: createdBeauticians[1].id, month: '2024-01', score: 85, level: 'B+', clientsServed: 42, revenue: 9800, notes: '美甲业务稳定增长' },
    { beauticianId: createdBeauticians[1].id, month: '2024-02', score: 82, level: 'B', clientsServed: 35, revenue: 8200, notes: '春节休假较多' },
    { beauticianId: createdBeauticians[1].id, month: '2024-03', score: 88, level: 'B+', clientsServed: 48, revenue: 11200, notes: '美睫项目推广效果不错' },
    { beauticianId: createdBeauticians[1].id, month: '2024-04', score: 90, level: 'A-', clientsServed: 50, revenue: 11800, notes: '客户好评率提升' },
    { beauticianId: createdBeauticians[1].id, month: '2024-05', score: 87, level: 'B+', clientsServed: 46, revenue: 10800, notes: '表现平稳' },
    { beauticianId: createdBeauticians[1].id, month: '2024-06', score: 89, level: 'B+', clientsServed: 49, revenue: 11500, notes: '新品学习积极' },
    // 何美琳
    { beauticianId: createdBeauticians[2].id, month: '2024-01', score: 94, level: 'A', clientsServed: 55, revenue: 16800, notes: '养生项目深受客户喜爱' },
    { beauticianId: createdBeauticians[2].id, month: '2024-02', score: 90, level: 'A-', clientsServed: 48, revenue: 14200, notes: '高客单价项目占比高' },
    { beauticianId: createdBeauticians[2].id, month: '2024-03', score: 96, level: 'A', clientsServed: 58, revenue: 17500, notes: '季度最佳表现' },
    { beauticianId: createdBeauticians[2].id, month: '2024-04', score: 92, level: 'A', clientsServed: 53, revenue: 15800, notes: '会员续卡率高' },
    { beauticianId: createdBeauticians[2].id, month: '2024-05', score: 95, level: 'A', clientsServed: 56, revenue: 16800, notes: '艾灸项目口碑传播效果好' },
    { beauticianId: createdBeauticians[2].id, month: '2024-06', score: 93, level: 'A', clientsServed: 54, revenue: 16200, notes: '继续保持优秀表现' },
    // 谢佳怡
    { beauticianId: createdBeauticians[3].id, month: '2024-01', score: 78, level: 'B', clientsServed: 32, revenue: 7200, notes: '新人适应期' },
    { beauticianId: createdBeauticians[3].id, month: '2024-02', score: 80, level: 'B', clientsServed: 35, revenue: 7800, notes: '技能进步明显' },
    { beauticianId: createdBeauticians[3].id, month: '2024-03', score: 83, level: 'B+', clientsServed: 40, revenue: 8800, notes: '客户沟通技巧提升' },
    { beauticianId: createdBeauticians[3].id, month: '2024-04', score: 85, level: 'B+', clientsServed: 43, revenue: 9500, notes: '逐渐成熟，客户评价好转' },
    { beauticianId: createdBeauticians[3].id, month: '2024-05', score: 87, level: 'B+', clientsServed: 45, revenue: 10200, notes: '独立处理客户问题能力增强' },
    { beauticianId: createdBeauticians[3].id, month: '2024-06', score: 88, level: 'B+', clientsServed: 47, revenue: 10800, notes: '半年度评估进步最大' },
  ];

  const createdPerformance = await prisma.performance.createMany({ data: performanceData });
  console.log(`✅ 创建 ${createdPerformance.count} 条绩效记录`);

  // ===== 12. 创建工资（4个美容师 x 6个月 = 24条）=====
  console.log('💰 创建工资记录...');
  const payrollData: Prisma.PayrollCreateManyInput[] = [];

  for (const perf of performanceData) {
    const beautician = createdBeauticians.find((b) => b.id === perf.beauticianId)!;
    const commission = perf.revenue * beautician.commissionRate;
    const bonus = perf.score >= 95 ? 800 : perf.score >= 90 ? 500 : perf.score >= 85 ? 300 : 0;
    const total = beautician.baseSalary + commission + bonus;

    const monthDate = new Date(perf.month + '-01');
    const isPast = monthDate < new Date(now.getFullYear(), now.getMonth(), 1);

    payrollData.push({
      beauticianId: perf.beauticianId,
      month: perf.month,
      baseSalary: beautician.baseSalary,
      commission,
      bonus,
      deductions: 0,
      total,
      status: isPast ? PayrollStatus.PAID : PayrollStatus.DRAFT,
      paidAt: isPast ? new Date(perf.month + '-15') : null,
    });
  }

  const createdPayroll = await prisma.payroll.createMany({ data: payrollData });
  console.log(`✅ 创建 ${createdPayroll.count} 条工资记录`);

  // ===== 13. 创建满意度调查（10条）=====
  console.log('📋 创建满意度调查...');
  const surveyData = [
    {
      clientId: createdClients[0].id,
      overall: 5,
      service: 5,
      environment: 4,
      price: 4,
      staff: 5,
      comment: '整体非常满意，环境优雅，服务专业，特别是林美容师的手法非常好！',
      status: SurveyStatus.COMPLETED,
    },
    {
      clientId: createdClients[1].id,
      overall: 4,
      service: 4,
      environment: 5,
      price: 3,
      staff: 4,
      comment: '环境很好，但是价格稍微有点贵，希望能多出一些优惠活动。',
      status: SurveyStatus.COMPLETED,
    },
    {
      clientId: createdClients[2].id,
      overall: 5,
      service: 5,
      environment: 5,
      price: 5,
      staff: 5,
      comment: '作为老会员，一直以来都很满意，希望你们越来越好！',
      status: SurveyStatus.COMPLETED,
    },
    {
      clientId: createdClients[3].id,
      overall: 4,
      service: 4,
      environment: 4,
      price: 4,
      staff: 3,
      comment: '敏感肌护理效果不错，但是等待时间有点长。',
      status: SurveyStatus.COMPLETED,
    },
    {
      clientId: createdClients[4].id,
      overall: 5,
      service: 5,
      environment: 5,
      price: 4,
      staff: 5,
      comment: '每次出差回来都会来做补水，效果很明显，皮肤水润了很多。',
      status: SurveyStatus.COMPLETED,
    },
    {
      clientId: createdClients[5].id,
      overall: 3,
      service: 3,
      environment: 4,
      price: 3,
      staff: 3,
      comment: '第一次来感觉还可以，但是推销有点多，希望改进。',
      status: SurveyStatus.COMPLETED,
    },
    {
      clientId: createdClients[6].id,
      overall: 5,
      service: 5,
      environment: 4,
      price: 5,
      staff: 5,
      comment: '养生项目特别棒，何美容师的艾灸手法很专业，做完身体暖和了很久。',
      status: SurveyStatus.COMPLETED,
    },
    {
      clientId: createdClients[7].id,
      overall: 4,
      service: 4,
      environment: 5,
      price: 4,
      staff: 4,
      comment: '喜欢这里的天然产品理念，对敏感肌很友好。',
      status: SurveyStatus.COMPLETED,
    },
    {
      clientId: createdClients[0].id,
      overall: 5,
      service: 5,
      environment: 5,
      price: 5,
      staff: 5,
      comment: '又来填写调查了，始终如一的高品质服务！',
      status: SurveyStatus.COMPLETED,
    },
    {
      clientId: createdClients[4].id,
      overall: 4,
      service: 4,
      environment: 3,
      price: 4,
      staff: 4,
      comment: '这次来感觉空调有点冷，其他方面都还不错。',
      status: SurveyStatus.COMPLETED,
    },
  ];

  const createdSurveys = await prisma.survey.createMany({ data: surveyData });
  console.log(`✅ 创建 ${createdSurveys.count} 条满意度调查`);

  // ===== 14. 创建流失风险（5条）=====
  console.log('⚠️ 创建流失风险记录...');
  const churnRiskData = [
    {
      clientId: createdClients[5].id,
      riskLevel: RiskLevel.HIGH,
      aiTag: '高流失风险',
      lastVisit: new Date(now.getFullYear(), now.getMonth() - 3, 15),
      avgVisitInterval: 7,
      daysSinceLastVisit: 90,
      riskFactors: '超过90天未到店;首次体验后无回访;无会员升级意向',
      suggestedAction: '电话回访了解原因，发送专属优惠券刺激回访',
    },
    {
      clientId: createdClients[1].id,
      riskLevel: RiskLevel.MEDIUM,
      aiTag: '中度关注',
      lastVisit: new Date(now.getFullYear(), now.getMonth() - 1, 20),
      avgVisitInterval: 14,
      daysSinceLastVisit: 45,
      riskFactors: '距上次消费超过1个月;只消费低价项目;未办卡',
      suggestedAction: '推荐适合的套餐卡，提高复购意愿',
    },
    {
      clientId: createdClients[7].id,
      riskLevel: RiskLevel.LOW,
      aiTag: '轻度风险',
      lastVisit: new Date(now.getFullYear(), now.getMonth() - 1, 5),
      avgVisitInterval: 21,
      daysSinceLastVisit: 35,
      riskFactors: '距离上次消费略超正常周期',
      suggestedAction: '发送关怀短信，提醒换季护肤',
    },
    {
      clientId: createdClients[3].id,
      riskLevel: RiskLevel.MEDIUM,
      aiTag: '中度关注',
      lastVisit: new Date(now.getFullYear(), now.getMonth() - 2, 10),
      avgVisitInterval: 30,
      daysSinceLastVisit: 60,
      riskFactors: '敏感肌客户回访周期长;未建立稳定护理习惯',
      suggestedAction: '推送敏感肌护理知识，提供免费皮肤检测',
    },
    {
      clientId: createdClients[0].id,
      riskLevel: RiskLevel.LOW,
      aiTag: '稳定客户',
      lastVisit: new Date(now.getFullYear(), now.getMonth(), 1),
      avgVisitInterval: 14,
      daysSinceLastVisit: 7,
      riskFactors: '无明显流失风险因素',
      suggestedAction: '保持现有服务品质，推荐升级会员',
    },
  ];

  const createdChurnRisks = await prisma.churnRisk.createMany({ data: churnRiskData });
  console.log(`✅ 创建 ${createdChurnRisks.count} 条流失风险记录`);

  // ===== 15. 创建系统设置（20条）=====
  console.log('⚙️ 创建系统设置...');
  const settingsData = [
    // 预约规则
    { key: 'appointment.maxAdvanceDays', value: '30', description: '预约最大提前天数', category: '预约' },
    { key: 'appointment.minAdvanceHours', value: '2', description: '预约最小提前小时数', category: '预约' },
    { key: 'appointment.cancelDeadlineHours', value: '4', description: '预约取消截止时间（小时）', category: '预约' },
    { key: 'appointment.defaultDuration', value: '60', description: '默认预约时长（分钟）', category: '预约' },
    { key: 'appointment.maxSameTimeClients', value: '6', description: '同一时段最大预约客户数', category: '预约' },
    // 考勤规则
    { key: 'attendance.workStartTime', value: '09:00', description: '上班时间', category: '考勤' },
    { key: 'attendance.workEndTime', value: '18:00', description: '下班时间', category: '考勤' },
    { key: 'attendance.lateThresholdMinutes', value: '15', description: '迟到判定阈值（分钟）', category: '考勤' },
    { key: 'attendance.earlyLeaveThresholdMinutes', value: '30', description: '早退判定阈值（分钟）', category: '考勤' },
    { key: 'attendance.lunchBreakStart', value: '12:00', description: '午休开始时间', category: '考勤' },
    { key: 'attendance.lunchBreakEnd', value: '13:30', description: '午休结束时间', category: '考勤' },
    // 绩效规则
    { key: 'performance.bonusThresholdA', value: '90', description: '绩效A级分数线', category: '绩效' },
    { key: 'performance.bonusThresholdBPlus', value: '85', description: '绩效B+级分数线', category: '绩效' },
    { key: 'performance.bonusThresholdB', value: '80', description: '绩效B级分数线', category: '绩效' },
    { key: 'performance.commissionBaseRate', value: '0.1', description: '基础提成比例', category: '绩效' },
    // 提醒时间
    { key: 'reminder.appointmentBeforeHours', value: '24', description: '预约提醒提前时间（小时）', category: '提醒' },
    { key: 'reminder.followUpDays', value: '3', description: '服务后跟进天数', category: '提醒' },
    { key: 'reminder.birthdayDaysBefore', value: '7', description: '生日提醒提前天数', category: '提醒' },
    { key: 'reminder.churnRiskDays', value: '30', description: '流失风险判定天数', category: '提醒' },
    { key: 'reminder.surveyAfterDays', value: '1', description: '满意度调查发送延迟（天）', category: '提醒' },
  ];

  const createdSettings = await prisma.systemSetting.createMany({ data: settingsData });
  console.log(`✅ 创建 ${createdSettings.count} 条系统设置`);

  // ===== 16. 创建 AI 决策记录（5条）=====
  console.log('🤖 创建 AI 决策记录...');
  const aiDecisionData = [
    {
      type: AiDecisionType.BRIEFING,
      title: '今日门店运营简报',
      content: '今日预计接待客户8人，已确认预约6人，待确认2人。林小婉排班已满，何美琳下午有空档。昨日营收3,860元，较上周同期增长12%。建议重点关注新客李雨萱的复购意向。',
      confidence: 0.92,
      relatedClientId: null,
      relatedBeauticianId: null,
    },
    {
      type: AiDecisionType.WARNING,
      title: '客户流失风险预警',
      content: '客户赵雅雯已超过90天未到店消费，属于高流失风险客户。该客户仅消费过一次（680元），首次体验后未回访。建议立即进行电话回访，了解未回访原因，并发送专属优惠券。',
      confidence: 0.85,
      relatedClientId: createdClients[5].id,
      relatedBeauticianId: null,
    },
    {
      type: AiDecisionType.SUGGESTION,
      title: '美容师排班优化建议',
      content: '根据过去30天的数据分析，周三下午和周五上午客流较少，建议适当减少排班人数。周六下午和周日全天为客流高峰，建议增加人手或延长营业时间。谢佳怡的客户评分近期有所提升，可以考虑适当增加排班。',
      confidence: 0.78,
      relatedClientId: null,
      relatedBeauticianId: createdBeauticians[3].id,
    },
    {
      type: AiDecisionType.BRIEFING,
      title: '月度营收分析报告',
      content: '本月截至目前营收68,500元，达成月目标（80,000元）的85.6%。护肤类项目占比45%，养生类占比32%，美甲类占比18%，美睫类占比5%。VIP客户贡献营收占比达62%。建议针对美甲和美睫项目推出组合套餐，提升客单价。',
      confidence: 0.95,
      relatedClientId: null,
      relatedBeauticianId: null,
    },
    {
      type: AiDecisionType.WARNING,
      title: '库存预警：玻尿酸精华即将不足',
      content: '深层清洁补水护理项目所需的核心产品「玻尿酸精华液」当前库存仅剩12瓶。按照近期使用量（日均3-4瓶），预计3-4天后将断货。该产品使用率高达89%，建议立即补货，以免影响预约服务。',
      confidence: 0.88,
      relatedClientId: null,
      relatedBeauticianId: null,
    },
  ];

  const createdAiDecisions = await prisma.aiDecision.createMany({ data: aiDecisionData });
  console.log(`✅ 创建 ${createdAiDecisions.count} 条 AI 决策记录`);

  console.log('\n🎉 所有 seed 数据创建完成！');
  console.log('📊 数据统计：');
  console.log(`   👥 用户: ${createdUsers.length}`);
  console.log(`   📋 客户档案: ${createdClients.length}`);
  console.log(`   💆 美容师: ${createdBeauticians.length}`);
  console.log(`   💅 服务项目: ${createdServices.length}`);
  console.log(`   📅 排班: ${createdSchedules.count}`);
  console.log(`   📆 预约: ${createdAppointments.count}`);
  console.log(`   🧾 订单: ${createdOrders.count}`);
  console.log(`   ⭐ 评价: ${createdReviews.count}`);
  console.log(`   🎫 优惠券: ${createdCoupons.count}`);
  console.log(`   🎉 活动: ${createdActivities.count}`);
  console.log(`   📝 考勤: ${createdAttendance.count}`);
  console.log(`   📊 绩效: ${createdPerformance.count}`);
  console.log(`   💰 工资: ${createdPayroll.count}`);
  console.log(`   📋 满意度: ${createdSurveys.count}`);
  console.log(`   ⚠️ 流失风险: ${createdChurnRisks.count}`);
  console.log(`   ⚙️ 系统设置: ${createdSettings.count}`);
  console.log(`   🤖 AI决策: ${createdAiDecisions.count}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
