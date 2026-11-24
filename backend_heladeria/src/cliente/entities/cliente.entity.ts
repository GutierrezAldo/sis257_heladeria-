import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Venta } from '../../venta/entities/venta.entity';
import { Pedido } from '../../pedido/entities/pedido.entity';

@Entity('clientes')
export class Cliente {
  @PrimaryGeneratedColumn('identity')
  id: number;

  @Column('varchar', { length: 20 })
  ci: string;

  @Column('varchar', { length: 150, name: 'razon_social' })
  razonSocial: string;

  @Column('varchar', { length: 20, nullable: true })
  telefono?: string;

  @Column('varchar', { length: 100, nullable: true })
  email?: string;

  @CreateDateColumn({ name: 'fecha_creacion' })
  fechaCreacion: Date;

  @UpdateDateColumn({ name: 'fecha_modificacion' })
  fechaModificacion: Date;

  @DeleteDateColumn({ name: 'fecha_eliminacion' })
  fechaEliminacion: Date;

  @OneToMany(() => Venta, venta => venta.cliente)
  ventas: Venta[];

  @OneToMany(() => Pedido, pedido => pedido.cliente)
  pedidos: Pedido[];
}