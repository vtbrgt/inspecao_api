import {
  BeforeInsert,
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryColumn,
} from 'typeorm';
import { randomUUID } from 'node:crypto';

import { InspectionItem } from './inspection-item.entity';

export enum InspectionStatus {
  EM_ANDAMENTO = 'em_andamento',
  FINALIZADA = 'finalizada',
}

@Entity('inspections')
export class Inspection {
  @PrimaryColumn('text')
  id: string;

  @Column()
  empresa: string;

  @Column()
  identificacaoLocal: string;

  @Column()
  unidade: string;

  @Column({
    type: 'enum',
    enum: InspectionStatus,
    default: InspectionStatus.EM_ANDAMENTO,
  })
  status: InspectionStatus;

  @CreateDateColumn({ type: 'timestamptz' })
  criadoEm: Date;

  @Column({ type: 'timestamptz', nullable: true, default: null })
  finalizadoEm: Date | null;

  @OneToMany(() => InspectionItem, (item) => item.inspection, {
    cascade: true,
  })
  itens: InspectionItem[];

  @BeforeInsert()
  generateId() {
    if (!this.id) this.id = randomUUID();
  }
}
