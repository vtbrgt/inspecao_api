import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateInspectionDto {
  @IsString()
  @IsNotEmpty({ message: 'Empresa é obrigatória.' })
  @MaxLength(200)
  empresa: string;

  @IsString()
  @IsNotEmpty({ message: 'Identificação do local é obrigatória.' })
  @MaxLength(200)
  identificacaoLocal: string;

  @IsString()
  @IsNotEmpty({ message: 'Unidade é obrigatória.' })
  @MaxLength(200)
  unidade: string;
}
