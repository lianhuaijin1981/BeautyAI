import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { configLoaders } from './config';
import { PrismaModule } from './prisma/prisma.module';
import { CacheModule } from './cache/cache.module';
import { ExportModule } from './export/export.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { CustomersModule } from './customers/customers.module';
import { BeauticiansModule } from './beauticians/beauticians.module';
import { ServicesModule } from './services/services.module';
import { AppointmentsModule } from './appointments/appointments.module';
import { OrdersModule } from './orders/orders.module';
import { CouponsModule } from './coupons/coupons.module';
import { ActivitiesModule } from './activities/activities.module';
import { AttendanceModule } from './attendance/attendance.module';
import { PerformanceModule } from './performance/performance.module';
import { PayrollModule } from './payroll/payroll.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { AiModule } from './ai/ai.module';
import { SettingsModule } from './settings/settings.module';
import { HealthModule } from './health/health.module';
import { PaymentModule } from './payment/payment.module';
import { UploadModule } from './upload/upload.module';
import { CacheInterceptor } from './cache/cache.interceptor';

@Module({
  imports: [
    // Global configuration
    ConfigModule.forRoot({
      isGlobal: true,
      load: configLoaders,
      envFilePath: ['.env', '.env.local', '.env.${NODE_ENV}'],
      cache: true,
    }),

    // Infrastructure modules
    PrismaModule,
    CacheModule,

    // Business modules
    AuthModule,
    UsersModule,
    CustomersModule,
    BeauticiansModule,
    ServicesModule,
    AppointmentsModule,
    OrdersModule,
    CouponsModule,
    ActivitiesModule,
    AttendanceModule,
    PerformanceModule,
    PayrollModule,
    AnalyticsModule,
    AiModule,
    SettingsModule,
    ExportModule,
    HealthModule,
    PaymentModule,
    UploadModule,
  ],
  providers: [
    // Global cache interceptor for automatic response caching
    {
      provide: APP_INTERCEPTOR,
      useClass: CacheInterceptor,
    },
  ],
})
export class AppModule {}
