import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Venta } from './entities/venta.entity';
import { VentaDetalle } from '../venta_detalle/entities/venta_detalle.entity';
import { Producto } from '../producto/entities/producto.entity';
import { Cliente } from '../cliente/entities/cliente.entity';
import { CreateVentaDto } from './dto/create-venta.dto';
import { UpdateVentaDto } from './dto/update-venta.dto';

@Injectable()
export class VentaService {
  constructor(
    @InjectRepository(Venta)
    private ventaRepository: Repository<Venta>,
    private dataSource: DataSource,
  ) {}

  async create(dto: CreateVentaDto): Promise<Venta> {
    return this.dataSource.transaction(async (manager) => {
      const cliente = await manager.findOneBy(Cliente, { id: dto.idCliente });
      if (!cliente) throw new NotFoundException('Cliente no encontrado');

      let totalBruto = 0;
      const detallesParaGuardar: Partial<VentaDetalle>[] = [];

      for (const item of dto.detalles) {
        const producto = await manager.findOneBy(Producto, { id: item.idProducto });
        if (!producto || producto.estado !== 'ACTIVO') {
          throw new BadRequestException(`Producto ${item.idProducto} no disponible`);
        }
        if (producto.stock < item.cantidad) {
          throw new BadRequestException(`Stock insuficiente para ${producto.nombre}`);
        }

        const precioUnitario = Number(producto.precio);
        const subtotal = precioUnitario * item.cantidad;
        totalBruto += subtotal;

        producto.stock -= item.cantidad;
        await manager.save(producto);

        detallesParaGuardar.push({
          idProducto: producto.id,
          cantidad: item.cantidad,
          precioUnitario,
          total: subtotal,
        });
      }

      const descuento = Number(dto.descuento || 0);
      if (descuento > totalBruto) {
        throw new BadRequestException('El descuento supera el total');
      }

      const venta = manager.create(Venta, {
        idCliente: dto.idCliente,
        idUsuario: dto.idUsuario,
        fecha: new Date(),
        descuento,
        totalVenta: totalBruto - descuento,
        estado: 'COMPLETADA',
      });
      const ventaGuardada = await manager.save(venta);

      const detalles = detallesParaGuardar.map((d) =>
        manager.create(VentaDetalle, { ...d, idVenta: ventaGuardada.id }),
      );
      await manager.save(detalles);

      return ventaGuardada;
    });
  }

  async findAll(): Promise<Venta[]> {
    return this.ventaRepository.find({
      relations: { cliente: true, usuario: true },
      order: { id: 'DESC' },
    });
  }

  async findOne(id: number): Promise<Venta> {
    const venta = await this.ventaRepository.findOne({
      where: { id },
      relations: { cliente: true, usuario: true, detalles: { producto: true } },
    });
    if (!venta) throw new NotFoundException(`Venta ${id} no encontrada`);
    return venta;
  }

  async update(id: number, updateVentaDto: UpdateVentaDto): Promise<Venta> {
    const venta = await this.findOne(id);
    Object.assign(venta, updateVentaDto);
    return this.ventaRepository.save(venta);
  }

  async remove(id: number): Promise<Venta> {
    const venta = await this.findOne(id);
    return this.ventaRepository.softRemove(venta);
  }
}
