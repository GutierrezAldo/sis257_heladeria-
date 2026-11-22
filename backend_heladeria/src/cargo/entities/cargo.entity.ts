import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Empleado } from '../../empleado/entities/empleado.entity';

@Entity('cargos')
export class Cargo {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 50, unique: true })
  nombre: string;

  @Column({ type: 'varchar', length: 150, nullable: true })
  descripcion: string;

  @OneToMany(() => Empleado, (empleado) => empleado.cargo)
  empleados: Empleado[];
}
