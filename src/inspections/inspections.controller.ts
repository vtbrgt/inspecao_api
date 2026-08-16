import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';

import { CreateInspectionDto } from './dto/create-inspection.dto';
import { CreateInspectionItemDto } from './dto/create-item.dto';
import { UpdateInspectionItemDto } from './dto/update-item.dto';
import { InspectionsService } from './inspections.service';

@Controller('inspections')
export class InspectionsController {
  constructor(private readonly inspectionsService: InspectionsService) {}

  @Post()
  create(@Body() dto: CreateInspectionDto) {
    return this.inspectionsService.create(dto);
  }

  @Get()
  findAll() {
    return this.inspectionsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.inspectionsService.findOneOrFail(id);
  }

  @Patch(':id/finalize')
  finalize(@Param('id') id: string) {
    return this.inspectionsService.finalize(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string) {
    await this.inspectionsService.remove(id);
  }

  @Post(':id/items')
  addItem(@Param('id') id: string, @Body() dto: CreateInspectionItemDto) {
    return this.inspectionsService.addItem(id, dto);
  }

  @Get(':id/items/:itemId')
  findItem(@Param('itemId') itemId: string) {
    return this.inspectionsService.findItemOrFail(itemId);
  }

  @Patch(':id/items/:itemId')
  updateItem(@Param('itemId') itemId: string, @Body() dto: UpdateInspectionItemDto) {
    return this.inspectionsService.updateItem(itemId, dto);
  }

  @Delete(':id/items/:itemId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async removeItem(@Param('itemId') itemId: string) {
    await this.inspectionsService.removeItem(itemId);
  }
}
