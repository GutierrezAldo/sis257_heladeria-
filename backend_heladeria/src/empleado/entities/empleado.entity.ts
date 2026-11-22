import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Usuario } from '../../usuario/entities/usuario.entity';
import { Pedido } from '../../pedido/entities/pedido.entity';
import { Cargo } from '../../cargo/entities/cargo.entity';

@Entity('empleados')
export class Empleado {
  @PrimaryGeneratedColumn('identity')
  id: number;

  @Column('varchar', { length: 50 })
  nombre: string;

  @Column('varchar', { length: 50 })
  apellido: string;

  @Column({ name: 'id_cargo' })
  idCargo: number;

  @Column('varchar', { length: 20 })
  telefono: string;

  @Column('varchar', { length: 255 })
  direccion: string;

  @CreateDateColumn({ name: 'fecha_creacion' })
  fechaCreacion: Date;

  @UpdateDateColumn({ name: 'fecha_modificacion' })
  fechaModificacion: Date;

  @DeleteDateColumn({ name: 'fecha_eliminacion' })
  fechaEliminacion: Date;

  @ManyToOne(() => Cargo, (cargo) => cargo.empleados, { eager: true })
  @JoinColumn({ name: 'id_cargo' })
  cargo: Cargo;

  @OneToOne(() => Usuario, usuario => usuario.empleado)
  usuario: Usuario;
  
  @OneToMany(() => Pedido, pedido => pedido.empleado)
  pedidos: Pedido[];

}

