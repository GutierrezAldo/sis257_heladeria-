import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { VentaDetalleService } from './venta_detalle.service';
import { VentaDetalle } from './entities/venta_detalle.entity';
import { createRepositoryMock } from '../common/testing/mocks';

describe('VentaDetalleService', () => {
  let service: VentaDetalleService;
  const repositoryMock = createRepositoryMock();

  const detalleMock = { id: 1, idVenta: 1, idProducto: 1, cantidad: 2, total: 30 };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        VentaDetalleService,
        { provide: getRepositoryToken(VentaDetalle), useValue: repositoryMock },
      ],
    }).compile();

    service = module.get<VentaDetalleService>(VentaDetalleService);
  });

  it('debe estar definido', () => {
    expect(service).toBeDefined();
  });

  it('debe crear un detalle de venta', async () => {
    repositoryMock.save.mockResolvedValue(detalleMock);
    expect(await service.create({ idVenta: 1, idProducto: 1, cantidad: 2 } as any)).toEqual(detalleMock);
  });

  it('debe listar todos los detalles de venta', async () => {
    repositoryMock.find.mockResolvedValue([detalleMock]);
    expect(await service.findAll()).toEqual([detalleMock]);
  });

  it('debe retornar un detalle por id o lanzar NotFoundException', async () => {
    repositoryMock.findOne.mockResolvedValueOnce(detalleMock);
    expect(await service.findOne(1)).toEqual(detalleMock);

    repositoryMock.findOne.mockResolvedValueOnce(null);
    await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
  });

  it('debe actualizar un detalle de venta', async () => {
    repositoryMock.findOne.mockResolvedValue({ ...detalleMock });
    repositoryMock.save.mockImplementation((datos) => Promise.resolve(datos));

    const resultado = await service.update(1, { cantidad: 4 } as any);
    expect(resultado.cantidad).toBe(4);
  });

  it('debe eliminar un detalle de venta con softRemove', async () => {
    repositoryMock.findOne.mockResolvedValue(detalleMock);
    repositoryMock.softRemove.mockResolvedValue(detalleMock);

    expect(await service.remove(1)).toEqual(detalleMock);
    expect(repositoryMock.softRemove).toHaveBeenCalledWith(detalleMock);
  });
});
