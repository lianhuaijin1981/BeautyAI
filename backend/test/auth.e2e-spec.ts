import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import { Role } from '@prisma/client';

describe('AuthController (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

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
    // Clean users table
    await prisma.user.deleteMany({});
  });

  describe('POST /api/v1/auth/register', () => {
    const registerDto = {
      phone: '13800138001',
      password: 'password123',
      role: Role.CLIENT,
      name: '测试用户',
    };

    it('should register a new user successfully', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send(registerDto)
        .expect(201);

      expect(response.body).toHaveProperty('accessToken');
      expect(response.body).toHaveProperty('refreshToken');
      expect(response.body.user).toBeDefined();
      expect(response.body.user.phone).toBe(registerDto.phone);
      expect(response.body.user.role).toBe(Role.CLIENT);
      expect(response.body.user.password).toBeUndefined();
    });

    it('should fail with duplicate phone number', async () => {
      // First registration
      await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send(registerDto)
        .expect(201);

      // Duplicate registration
      const response = await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send(registerDto)
        .expect(409);

      expect(response.body.message).toContain('已存在');
    });

    it('should fail with invalid phone number', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send({ ...registerDto, phone: '123' })
        .expect(400);

      expect(response.body.message).toBeDefined();
    });

    it('should fail with short password', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send({ ...registerDto, password: '123' })
        .expect(400);

      expect(response.body.message).toBeDefined();
    });

    it('should register with BOSS role and store name', async () => {
      const bossDto = {
        phone: '13800138002',
        password: 'password123',
        role: Role.BOSS,
        name: '老板',
        storeName: '美丽美容院',
      };

      const response = await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send(bossDto)
        .expect(201);

      expect(response.body.user.role).toBe(Role.BOSS);
    });

    it('should register with BEAUTICIAN role', async () => {
      const beauticianDto = {
        phone: '13800138003',
        password: 'password123',
        role: Role.BEAUTICIAN,
        name: '美容师',
        specialties: ['护肤', '美甲'],
      };

      const response = await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send(beauticianDto)
        .expect(201);

      expect(response.body.user.role).toBe(Role.BEAUTICIAN);
    });
  });

  describe('POST /api/v1/auth/login', () => {
    const loginDto = {
      phone: '13800138001',
      password: 'password123',
    };

    beforeEach(async () => {
      // Register a user first
      await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send({
          ...loginDto,
          role: Role.CLIENT,
          name: '测试用户',
        });
    });

    it('should login with valid credentials', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send(loginDto)
        .expect(200);

      expect(response.body).toHaveProperty('accessToken');
      expect(response.body).toHaveProperty('refreshToken');
      expect(response.body.user).toBeDefined();
      expect(response.body.user.phone).toBe(loginDto.phone);
      expect(response.body.user.password).toBeUndefined();
    });

    it('should fail with wrong password', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({ ...loginDto, password: 'wrongpassword' })
        .expect(401);

      expect(response.body.message).toContain('密码');
    });

    it('should fail with non-existent phone', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({ phone: '13800000000', password: 'password123' })
        .expect(401);

      expect(response.body.message).toBeDefined();
    });

    it('should fail with invalid phone format', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({ phone: '123', password: 'password123' })
        .expect(400);

      expect(response.body.message).toBeDefined();
    });
  });

  describe('POST /api/v1/auth/refresh', () => {
    let refreshToken: string;

    beforeEach(async () => {
      const registerResponse = await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send({
          phone: '13800138004',
          password: 'password123',
          role: Role.CLIENT,
          name: '测试用户',
        });

      refreshToken = registerResponse.body.refreshToken;
    });

    it('should refresh access token with valid refresh token', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/auth/refresh')
        .send({ refreshToken })
        .expect(200);

      expect(response.body).toHaveProperty('accessToken');
      expect(response.body).toHaveProperty('refreshToken');
      expect(response.body.accessToken).not.toBe(refreshToken);
    });

    it('should fail with invalid refresh token', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/auth/refresh')
        .send({ refreshToken: 'invalid-token' })
        .expect(401);

      expect(response.body.message).toBeDefined();
    });

    it('should fail with missing refresh token', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/auth/refresh')
        .send({})
        .expect(400);

      expect(response.body.message).toBeDefined();
    });
  });

  describe('Role-based Access Control', () => {
    let clientToken: string;
    let bossToken: string;

    beforeEach(async () => {
      // Register client
      const clientRes = await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send({
          phone: '13800138005',
          password: 'password123',
          role: Role.CLIENT,
          name: '客户',
        });
      clientToken = clientRes.body.accessToken;

      // Register boss
      const bossRes = await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send({
          phone: '13800138006',
          password: 'password123',
          role: Role.BOSS,
          name: '老板',
        });
      bossToken = bossRes.body.accessToken;
    });

    it('should allow BOSS to access admin routes', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/analytics/dashboard')
        .set('Authorization', `Bearer ${bossToken}`)
        .expect(200);

      expect(response.body).toBeDefined();
    });

    it('should deny CLIENT access to admin routes', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/analytics/dashboard')
        .set('Authorization', `Bearer ${clientToken}`)
        .expect(403);

      expect(response.body.message).toContain('权限');
    });

    it('should allow CLIENT to access public routes', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/services')
        .set('Authorization', `Bearer ${clientToken}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
    });

    it('should require authentication for protected routes', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/appointments')
        .expect(401);

      expect(response.body.message).toContain('未授权');
    });
  });

  describe('GET /api/v1/auth/me', () => {
    let accessToken: string;
    const userPhone = '13800138007';

    beforeEach(async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send({
          phone: userPhone,
          password: 'password123',
          role: Role.CLIENT,
          name: '测试用户',
        });

      accessToken = response.body.accessToken;
    });

    it('should get current user profile', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.phone).toBe(userPhone);
      expect(response.body.password).toBeUndefined();
    });

    it('should fail without token', async () => {
      await request(app.getHttpServer())
        .get('/api/v1/auth/me')
        .expect(401);
    });

    it('should fail with invalid token', async () => {
      await request(app.getHttpServer())
        .get('/api/v1/auth/me')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);
    });
  });
});
