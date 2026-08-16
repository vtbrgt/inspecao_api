import {
  BeforeInsert,
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from 'typeorm';
import { randomUUID } from 'node:crypto';

import { Inspection } from './inspection.entity';

export enum Situacao {
  CONFORME = 'conforme',
  NAO_CONFORME = 'nao_conforme',
  NAO_SE_APLICA = 'nao_se_aplica',
}

@Entity('inspection_items')
export class InspectionItem {
  @PrimaryColumn('text')
  id: string;

  @Column()
  inspectionId: string;

  @ManyToOne(() => Inspection, (inspection) => inspection.itens, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'inspectionId' })
  inspection: Inspection;

  @Column()
  local: string;

  @Column()
  subLocal: string;

  @Column()
  risco: string;

  @Column({ type: 'enum', enum: Situacao })
  situacao: Situacao;

  @Column({ default: '' })
  observacao: string;

  @Column('text', { array: true, default: '{}' })
  imagens: string[];

  @CreateDateColumn({ type: 'timestamptz' })
  criadoEm: Date;

  @BeforeInsert()
  generateId() {
    if (!this.id) this.id = randomUUID();
  }
}
