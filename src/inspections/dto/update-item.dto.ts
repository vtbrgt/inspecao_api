import { PartialType } from '@nestjs/mapped-types';

import { CreateInspectionItemDto } from './create-item.dto';

export class UpdateInspectionItemDto extends PartialType(CreateInspectionItemDto) {}
