import {
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

import { Situacao } from '../entities/inspection-item.entity';

export class CreateInspectionItemDto {
  @IsString()
  @IsNotEmpty({ message: 'Local é obrigatório.' })
  @MaxLength(200)
  local: string;

  @IsString()
  @IsNotEmpty({ message: 'Sub local é obrigatório.' })
  @MaxLength(200)
  subLocal: string;

  @IsString()
  @IsNotEmpty({ message: 'Risco identificado é obrigatório.' })
  @MaxLength(500)
  risco: string;

  @IsEnum(Situacao, { message: 'Situação inválida.' })
  situacao: Situacao;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  observacao?: string;

  @IsArray()
  @ArrayMinSize(1, { message: 'Anexe ao menos uma foto do item verificado.' })
  @IsString({ each: true, message: 'Cada imagem deve ser a URL retornada pelo upload.' })
  imagens: string[];
}
