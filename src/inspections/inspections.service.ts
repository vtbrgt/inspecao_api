import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { CreateInspectionDto } from './dto/create-inspection.dto';
import { CreateInspectionItemDto } from './dto/create-item.dto';
import { UpdateInspectionItemDto } from './dto/update-item.dto';
import { InspectionItem } from './entities/inspection-item.entity';
import { Inspection, InspectionStatus } from './entities/inspection.entity';
import { deleteImageFromCloudinary } from '../uploads/cloudinary';

@Injectable()
export class InspectionsService {
  constructor(
    @InjectRepository(Inspection)
    private readonly inspectionsRepo: Repository<Inspection>,
    @InjectRepository(InspectionItem)
    private readonly itemsRepo: Repository<InspectionItem>,
  ) {}

  create(dto: CreateInspectionDto): Promise<Inspection> {
    const inspection = this.inspectionsRepo.create({
      ...dto,
      status: InspectionStatus.EM_ANDAMENTO,
    });
    return this.inspectionsRepo.save(inspection);
  }

  findAll(): Promise<Inspection[]> {
    return this.inspectionsRepo.find({
      order: { criadoEm: 'DESC' },
      relations: { itens: true },
    });
  }

  async findOneOrFail(id: string): Promise<Inspection> {
    const inspection = await this.inspectionsRepo.findOne({
      where: { id },
      relations: { itens: true },
    });
    if (!inspection) {
      throw new NotFoundException(`Inspeção "${id}" não encontrada.`);
    }
    inspection.itens.sort((a, b) => a.criadoEm.getTime() - b.criadoEm.getTime());
    return inspection;
  }

  async finalize(id: string): Promise<Inspection> {
    const inspection = await this.findOneOrFail(id);
    if (inspection.status === InspectionStatus.FINALIZADA) {
      return inspection;
    }
    inspection.status = InspectionStatus.FINALIZADA;
    inspection.finalizadoEm = new Date();
    return this.inspectionsRepo.save(inspection);
  }

  async remove(id: string): Promise<void> {
    const inspection = await this.findOneOrFail(id);
    const allImageUrls = inspection.itens.flatMap((item) => item.imagens);
    await this.inspectionsRepo.remove(inspection);
    await Promise.all(allImageUrls.map((url) => deleteImageFromCloudinary(url)));
  }

  async addItem(inspectionId: string, dto: CreateInspectionItemDto): Promise<InspectionItem> {
    const inspection = await this.findOneOrFail(inspectionId);
    this.assertEditable(inspection);

    const item = this.itemsRepo.create({ ...dto, inspectionId });
    return this.itemsRepo.save(item);
  }

  async findItemOrFail(itemId: string): Promise<InspectionItem> {
    const item = await this.itemsRepo.findOne({ where: { id: itemId } });
    if (!item) {
      throw new NotFoundException(`Item "${itemId}" não encontrado.`);
    }
    return item;
  }

  async updateItem(itemId: string, dto: UpdateInspectionItemDto): Promise<InspectionItem> {
    const item = await this.findItemOrFail(itemId);
    const inspection = await this.findOneOrFail(item.inspectionId);
    this.assertEditable(inspection);

    const previousImages = item.imagens;
    Object.assign(item, dto);
    const saved = await this.itemsRepo.save(item);

    if (dto.imagens) {
      const removedImages = previousImages.filter((url) => !dto.imagens!.includes(url));
      await Promise.all(removedImages.map((url) => deleteImageFromCloudinary(url)));
    }

    return saved;
  }

  async removeItem(itemId: string): Promise<void> {
    const item = await this.findItemOrFail(itemId);
    const inspection = await this.findOneOrFail(item.inspectionId);
    this.assertEditable(inspection);

    await this.itemsRepo.remove(item);
    await Promise.all(item.imagens.map((url) => deleteImageFromCloudinary(url)));
  }

  /** Uma inspeção finalizada é somente leitura — trava criação/edição/exclusão de itens. */
  private assertEditable(inspection: Inspection): void {
    if (inspection.status === InspectionStatus.FINALIZADA) {
      throw new ConflictException('Esta inspeção já foi finalizada e não pode mais ser editada.');
    }
  }
}
