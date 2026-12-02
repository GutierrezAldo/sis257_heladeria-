import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { VentaService } from './venta.service';
import { Venta } from './entities/venta.entity';
import { createRepositoryMock } from '../common/testing/mocks';

describe('VentaService', () => {
  let service: VentaService;
  const repositoryMock = createRepositoryMock();

  const managerMock = {
    findOneBy: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
  };

  const dataSourceMock = {
    transaction: jest.fn((cb) => cb(managerMock)),
  };

  const ventaMock = { id: 1, idCliente: 1, idUsuario: 1, descuento: 5, totalVenta: 45, estado: 'COMPLETADA' };
  const dto = {
    idCliente: 1,
    idUsuario: 1,
    descuento: 5,
    detalles: [{ idProducto: 10, cantidad: 2 }],
  } as any;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        VentaService,
        { provide: getRepositoryToken(Venta), useValue: repositoryMock },
        { provide: DataSource, useValue: dataSourceMock },
      ],
    }).compile();

    service = module.get<VentaService>(VentaService);
  });

  it('debe estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('debe registrar una venta, descontar stock y guardar detalles', async () => {
      const producto = { id: 10, nombre: 'Helado', precio: 25, stock: 10, estado: 'ACTIVO' };
      managerMock.findOneBy
        .mockResolvedValueOnce({ id: 1 })
        .mockResolvedValueOnce(producto);
      managerMock.create.mockImplementation((_entity, data) => data);
      managerMock.save
        .mockResolvedValueOnce(producto)
        .mockResolvedValueOnce({ ...ventaMock, id: 1 })
        .mockResolvedValueOnce([]);

      const resultado = await service.create(dto);
      expect(resultado.totalVenta).toBe(45);
      expect(producto.stock).toBe(8);
    });

    it('debe usar descuento 0 si no se envía descuento', async () => {
      const producto = { id: 10, nombre: 'Helado', precio: 25, stock: 10, estado: 'ACTIVO' };
      managerMock.findOneBy.mockResolvedValueOnce({ id: 1 }).mockResolvedValueOnce(producto);
      managerMock.create.mockImplementation((_entity, data) => data);
      managerMock.save
        .mockResolvedValueOnce(producto)
        .mockResolvedValueOnce({ id: 1, descuento: 0, totalVenta: 50 })
        .mockResolvedValueOnce([]);

      const resultado = await service.create({ ...dto, descuento: undefined });
      expect(resultado.totalVenta).toBe(50);
    });

    it('debe lanzar NotFoundException si el cliente no existe', async () => {
      managerMock.findOneBy.mockResolvedValueOnce(null);
      await expect(service.create(dto)).rejects.toThrow(NotFoundException);
    });

    it('debe lanzar BadRequestException si el producto no existe o está inactivo', async () => {
      managerMock.findOneBy
        .mockResolvedValueOnce({ id: 1 })
        .mockResolvedValueOnce({ id: 10, estado: 'INACTIVO', stock: 10 });

      await expect(service.create(dto)).rejects.toThrow(BadRequestException);
    });

    it('debe lanzar BadRequestException si el stock es insuficiente', async () => {
      managerMock.findOneBy
        .mockResolvedValueOnce({ id: 1 })
        .mockResolvedValueOnce({ id: 10, nombre: 'Helado', precio: 25, stock: 1, estado: 'ACTIVO' });

      await expect(service.create(dto)).rejects.toThrow(BadRequestException);
    });

    it('debe lanzar BadRequestException si el descuento supera el total', async () => {
      const producto = { id: 10, nombre: 'Helado', precio: 10, stock: 10, estado: 'ACTIVO' };
      managerMock.findOneBy.mockResolvedValueOnce({ id: 1 }).mockResolvedValueOnce(producto);
      managerMock.save.mockResolvedValueOnce(producto);

      await expect(service.create({ ...dto, descuento: 999 })).rejects.toThrow(BadRequestException);
    });
  });

  describe('findAll', () => {
    it('debe retornar la lista de ventas', async () => {
      repositoryMock.find.mockResolvedValue([ventaMock]);
      expect(await service.findAll()).toEqual([ventaMock]);
    });
  });

  describe('findOne', () => {
    it('debe retornar una venta por su id', async () => {
      repositoryMock.findOne.mockResolvedValue(ventaMock);
      expect(await service.findOne(1)).toEqual(ventaMock);
    });

    it('debe lanzar NotFoundException si la venta no existe', async () => {
      repositoryMock.findOne.mockResolvedValue(null);
      await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('debe actualizar una venta', async () => {
      repositoryMock.findOne.mockResolvedValue({ ...ventaMock });
      repositoryMock.save.mockImplementation((datos) => Promise.resolve(datos));

      const resultado = await service.update(1, { estado: 'ANULADA' } as any);
      expect(resultado.estado).toBe('ANULADA');
    });

    it('debe lanzar NotFoundException si la venta a actualizar no existe', async () => {
      repositoryMock.findOne.mockResolvedValue(null);
      await expect(service.update(99, {} as any)).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('debe eliminar una venta', async () => {
      repositoryMock.findOne.mockResolvedValue(ventaMock);
      repositoryMock.softRemove.mockResolvedValue(ventaMock);

      expect(await service.remove(1)).toEqual(ventaMock);
      expect(repositoryMock.softRemove).toHaveBeenCalledWith(ventaMock);
    });

    it('debe lanzar NotFoundException si la venta a eliminar no existe', async () => {
      repositoryMock.findOne.mockResolvedValue(null);
      await expect(service.remove(99)).rejects.toThrow(NotFoundException);
    });
  });
});
