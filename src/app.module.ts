import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AppController } from './app.controller';
import { InspectionItem } from './inspections/entities/inspection-item.entity';
import { Inspection } from './inspections/entities/inspection.entity';
import { InspectionsModule } from './inspections/inspections.module';
import { UploadsModule } from './uploads/uploads.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: process.env.DATABASE_URL,
      entities: [Inspection, InspectionItem],
      synchronize: true,
      ssl: { rejectUnauthorized: false },
    }),
    InspectionsModule,
    UploadsModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
