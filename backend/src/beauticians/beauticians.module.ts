import { Module } from '@nestjs/common';
import { BeauticiansService } from './beauticians.service';
import { BeauticiansController } from './beauticians.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [BeauticiansController],
  providers: [BeauticiansService],
  exports: [BeauticiansService],
})
export class BeauticiansModule {}
