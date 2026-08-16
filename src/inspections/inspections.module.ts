import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { InspectionItem } from './entities/inspection-item.entity';
import { Inspection } from './entities/inspection.entity';
import { InspectionsController } from './inspections.controller';
import { InspectionsService } from './inspections.service';

@Module({
  imports: [TypeOrmModule.forFeature([Inspection, InspectionItem])],
  controllers: [InspectionsController],
  providers: [InspectionsService],
})
export class InspectionsModule {}
