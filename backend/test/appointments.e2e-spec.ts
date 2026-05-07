import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import { Role } from '@prisma/client';

describe('AppointmentsController (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let clientToken: string;
  let bossToken: string;
  let clientId: string;
  let beauticianId: string;
  let serviceId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
      }),
    );
    app.setGlobalPrefix('api/v1');

    await app.init();
    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    // Clean tables
    await prisma.appointment.deleteMany({});
    await prisma.order.deleteMany({});
    await prisma.service.deleteMany({});
    await prisma.beautician.deleteMany({});
    await prisma.customer.deleteMany({});
    await prisma.user.deleteMany({});

    // Create test users
    const clientRes = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        phone: '13800138001',
        password: 'password123',
        role: Role.CLIENT,
        name: '测试客户',
      });
    clientToken = clientRes.body.accessToken;
    clientId = clientRes.body.user.id;

    const bossRes = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        phone: '13800138002',
        password: 'password123',
        role: Role.BOSS,
        name: '测试老板',
      });
    bossToken = bossRes.body.accessToken;

    // Create customer profile
    const customer = await prisma.customer.create({
      data: {
        userId: clientId,
        name: '测试客户',
        phone: '13800138001',
      },
    });

    // Create beautician
    const beauticianUser = await prisma.user.create({
      data: {
        phone: '13800138003',
        password: 'hashedpassword',
        role: Role.BEAUTICIAN,
        name: '测试美容师',
      },
    });

    const beautician = await prisma.beautician.create({
      data: {
        userId: beauticianUser.id,
        name: '测试美容师',
        specialties: ['护肤', '美甲'],
        workingHours: { start: '09:00', end: '18:00' },
      },
    });
    beauticianId = beautician.id;

    // Create service
    const service = await prisma.service.create({
      data: {
        name: '深层清洁护肤',
        description: '专业深层清洁护肤服务',
        price: 298,
        duration: 60,
        category: '护肤',
      },
    });
    serviceId = service.id;
  });

  describe('POST /api/v1/appointments', () => {
    const createAppointmentDto = {
      clientId: 'placeholder',
      beauticianId: 'placeholder',
      serviceId: 'placeholder',
      date: '2024-12-25',
      startTime: '10:00',
      notes: '请准备温热敷巾',
    };

    it('should create a new appointment successfully', async () => {
      const dto = {
        ...createAppointmentDto,
        clientId,
        beauticianId,
        serviceId,
      };

      const response = await request(app.getHttpServer())
        .post('/api/v1/appointments')
        .set('Authorization', `Bearer ${clientToken}`)
        .send(dto)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.clientId).toBe(clientId);
      expect(response.body.beauticianId).toBe(beauticianId);
      expect(response.body.serviceId).toBe(serviceId);
      expect(response.body.status).toBe('PENDING');
    });

    it('should detect time conflict for same beautician', async () => {
      const dto = {
        ...createAppointmentDto,
        clientId,
        beauticianId,
        serviceId,
        date: '2024-12-26',
        startTime: '14:00',
      };

      // Create first appointment
      await request(app.getHttpServer())
        .post('/api/v1/appointments')
        .set('Authorization', `Bearer ${clientToken}`)
        .send(dto)
        .expect(201);

      // Try to create conflicting appointment (same beautician, overlapping time)
      const conflictDto = {
        ...dto,
        clientId, // Different client, same beautician
        startTime: '14:30', // Overlaps with 14:00 appointment (60 min duration)
      };

      const response = await request(app.getHttpServer())
        .post('/api/v1/appointments')
        .set('Authorization', `Bearer ${clientToken}`)
        .send(conflictDto)
        .expect(409);

      expect(response.body.message).toContain('时间冲突');
    });

    it('should allow same time for different beauticians', async () => {
      // Create another beautician
      const anotherBeauticianUser = await prisma.user.create({
        data: {
          phone: '13800138004',
          password: 'hashedpassword',
          role: Role.BEAUTICIAN,
          name: '另一个美容师',
        },
      });

      const anotherBeautician = await prisma.beautician.create({
        data: {
          userId: anotherBeauticianUser.id,
          name: '另一个美容师',
          specialties: ['美甲'],
          workingHours: { start: '09:00', end: '18:00' },
        },
      });

      const dto1 = {
        ...createAppointmentDto,
        clientId,
        beauticianId,
        serviceId,
        date: '2024-12-27',
        startTime: '10:00',
      };

      const dto2 = {
        ...createAppointmentDto,
        clientId,
        beauticianId: anotherBeautician.id,
        serviceId,
        date: '2024-12-27',
        startTime: '10:00',
      };

      await request(app.getHttpServer())
        .post('/api/v1/appointments')
        .set('Authorization', `Bearer ${clientToken}`)
        .send(dto1)
        .expect(201);

      await request(app.getHttpServer())
        .post('/api/v1/appointments')
        .set('Authorization', `Bearer ${clientToken}`)
        .send(dto2)
        .expect(201);
    });

    it('should fail with invalid date format', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/appointments')
        .set('Authorization', `Bearer ${clientToken}`)
        .send({
          ...createAppointmentDto,
          clientId,
          beauticianId,
          serviceId,
          date: 'invalid-date',
        })
        .expect(400);

      expect(response.body.message).toBeDefined();
    });

    it('should fail without authentication', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/appointments')
        .send(createAppointmentDto)
        .expect(401);
    });

    it('should fail with past date', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/appointments')
        .set('Authorization', `Bearer ${clientToken}`)
        .send({
          ...createAppointmentDto,
          clientId,
          beauticianId,
          serviceId,
          date: '2020-01-01',
        })
        .expect(400);

      expect(response.body.message).toContain('过去');
    });
  });

  describe('PATCH /api/v1/appointments/:id/confirm', () => {
    let appointmentId: string;

    beforeEach(async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/appointments')
        .set('Authorization', `Bearer ${clientToken}`)
        .send({
          clientId,
          beauticianId,
          serviceId,
          date: '2024-12-28',
          startTime: '10:00',
        });

      appointmentId = response.body.id;
    });

    it('should confirm appointment as BOSS', async () => {
      const response = await request(app.getHttpServer())
        .patch(`/api/v1/appointments/${appointmentId}/confirm`)
        .set('Authorization', `Bearer ${bossToken}`)
        .expect(200);

      expect(response.body.status).toBe('CONFIRMED');
    });

    it('should not allow CLIENT to confirm', async () => {
      await request(app.getHttpServer())
        .patch(`/api/v1/appointments/${appointmentId}/confirm`)
        .set('Authorization', `Bearer ${clientToken}`)
        .expect(403);
    });

    it('should fail for non-existent appointment', async () => {
      await request(app.getHttpServer())
        .patch('/api/v1/appointments/non-existent-id/confirm')
        .set('Authorization', `Bearer ${bossToken}`)
        .expect(404);
    });
  });

  describe('PATCH /api/v1/appointments/:id/cancel', () => {
    let appointmentId: string;

    beforeEach(async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/appointments')
        .set('Authorization', `Bearer ${clientToken}`)
        .send({
          clientId,
          beauticianId,
          serviceId,
          date: '2024-12-29',
          startTime: '11:00',
        });

      appointmentId = response.body.id;
    });

    it('should cancel appointment as CLIENT', async () => {
      const response = await request(app.getHttpServer())
        .patch(`/api/v1/appointments/${appointmentId}/cancel`)
        .set('Authorization', `Bearer ${clientToken}`)
        .send({ reason: '临时有事' })
        .expect(200);

      expect(response.body.status).toBe('CANCELLED');
    });

    it('should cancel appointment as BOSS', async () => {
      const response = await request(app.getHttpServer())
        .patch(`/api/v1/appointments/${appointmentId}/cancel`)
        .set('Authorization', `Bearer ${bossToken}`)
        .send({ reason: '美容师请假' })
        .expect(200);

      expect(response.body.status).toBe('CANCELLED');
    });

    it('should fail to cancel already cancelled appointment', async () => {
      // First cancel
      await request(app.getHttpServer())
        .patch(`/api/v1/appointments/${appointmentId}/cancel`)
        .set('Authorization', `Bearer ${clientToken}`)
        .send({ reason: '临时有事' });

      // Try to cancel again
      const response = await request(app.getHttpServer())
        .patch(`/api/v1/appointments/${appointmentId}/cancel`)
        .set('Authorization', `Bearer ${clientToken}`)
        .send({ reason: '再次取消' })
        .expect(400);

      expect(response.body.message).toContain('已取消');
    });
  });

  describe('PATCH /api/v1/appointments/:id/verify', () => {
    let appointmentId: string;

    beforeEach(async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/appointments')
        .set('Authorization', `Bearer ${clientToken}`)
        .send({
          clientId,
          beauticianId,
          serviceId,
          date: '2024-12-30',
          startTime: '14:00',
        });

      appointmentId = response.body.id;

      // Confirm the appointment first
      await request(app.getHttpServer())
        .patch(`/api/v1/appointments/${appointmentId}/confirm`)
        .set('Authorization', `Bearer ${bossToken}`);
    });

    it('should verify completed appointment as BOSS', async () => {
      const response = await request(app.getHttpServer())
        .patch(`/api/v1/appointments/${appointmentId}/verify`)
        .set('Authorization', `Bearer ${bossToken}`)
        .expect(200);

      expect(response.body.status).toBe('COMPLETED');
    });

    it('should not allow CLIENT to verify', async () => {
      await request(app.getHttpServer())
        .patch(`/api/v1/appointments/${appointmentId}/verify`)
        .set('Authorization', `Bearer ${clientToken}`)
        .expect(403);
    });

    it('should fail to verify unconfirmed appointment', async () => {
      // Create a new unconfirmed appointment
      const newAppointment = await request(app.getHttpServer())
        .post('/api/v1/appointments')
        .set('Authorization', `Bearer ${clientToken}`)
        .send({
          clientId,
          beauticianId,
          serviceId,
          date: '2024-12-31',
          startTime: '15:00',
        });

      const response = await request(app.getHttpServer())
        .patch(`/api/v1/appointments/${newAppointment.body.id}/verify`)
        .set('Authorization', `Bearer ${bossToken}`)
        .expect(400);

      expect(response.body.message).toContain('未确认');
    });
  });

  describe('GET /api/v1/appointments', () => {
    beforeEach(async () => {
      // Create multiple appointments
      for (let i = 0; i < 3; i++) {
        await request(app.getHttpServer())
          .post('/api/v1/appointments')
          .set('Authorization', `Bearer ${clientToken}`)
          .send({
            clientId,
            beauticianId,
            serviceId,
            date: `2024-12-${25 + i}`,
            startTime: `${10 + i}:00`,
          });
      }
    });

    it('should get appointment list', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/appointments')
        .set('Authorization', `Bearer ${clientToken}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThanOrEqual(3);
    });

    it('should filter by date range', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/appointments?startDate=2024-12-25&endDate=2024-12-26')
        .set('Authorization', `Bearer ${clientToken}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
    });

    it('should filter by status', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/appointments?status=PENDING')
        .set('Authorization', `Bearer ${clientToken}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      response.body.forEach((appointment: any) => {
        expect(appointment.status).toBe('PENDING');
      });
    });

    it('should filter by beautician', async () => {
      const response = await request(app.getHttpServer())
        .get(`/api/v1/appointments?beauticianId=${beauticianId}`)
        .set('Authorization', `Bearer ${clientToken}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
    });
  });

  describe('GET /api/v1/appointments/:id', () => {
    let appointmentId: string;

    beforeEach(async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/appointments')
        .set('Authorization', `Bearer ${clientToken}`)
        .send({
          clientId,
          beauticianId,
          serviceId,
          date: '2024-12-25',
          startTime: '10:00',
          notes: '测试备注',
        });

      appointmentId = response.body.id;
    });

    it('should get appointment by id', async () => {
      const response = await request(app.getHttpServer())
        .get(`/api/v1/appointments/${appointmentId}`)
        .set('Authorization', `Bearer ${clientToken}`)
        .expect(200);

      expect(response.body.id).toBe(appointmentId);
      expect(response.body.notes).toBe('测试备注');
    });

    it('should return 404 for non-existent appointment', async () => {
      await request(app.getHttpServer())
        .get('/api/v1/appointments/non-existent-id')
        .set('Authorization', `Bearer ${clientToken}`)
        .expect(404);
    });
  });
});
