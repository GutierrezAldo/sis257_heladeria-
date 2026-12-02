import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { CompraDetalleService } from './compra_detalle.service';
import { CompraDetalle } from './entities/compra_detalle.entity';
import { createRepositoryMock } from '../common/testing/mocks';

describe('CompraDetalleService', () => {
  let service: CompraDetalleService;
  const repositoryMock = createRepositoryMock();

  const detalleMock = { id: 1, idCompra: 1, idProducto: 1, cantidad: 5, subtotal: 50 };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CompraDetalleService,
        { provide: getRepositoryToken(CompraDetalle), useValue: repositoryMock },
      ],
    }).compile();

    service = module.get<CompraDetalleService>(CompraDetalleService);
  });

  it('debe estar definido', () => {
    expect(service).toBeDefined();
  });

  it('debe crear un detalle de compra', async () => {
    repositoryMock.save.mockResolvedValue(detalleMock);
    expect(await service.create({ idCompra: 1, idProducto: 1, cantidad: 5 } as any)).toEqual(detalleMock);
  });

  it('debe listar todos los detalles de compra', async () => {
    repositoryMock.find.mockResolvedValue([detalleMock]);
    expect(await service.findAll()).toEqual([detalleMock]);
  });

  it('debe retornar un detalle por id o lanzar NotFoundException', async () => {
    repositoryMock.findOne.mockResolvedValueOnce(detalleMock);
    expect(await service.findOne(1)).toEqual(detalleMock);

    repositoryMock.findOne.mockResolvedValueOnce(null);
    await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
  });

  it('debe actualizar un detalle de compra', async () => {
    repositoryMock.findOne.mockResolvedValue({ ...detalleMock });
    repositoryMock.save.mockImplementation((datos) => Promise.resolve(datos));

    const resultado = await service.update(1, { cantidad: 10 } as any);
    expect(resultado.cantidad).toBe(10);
  });

  it('debe eliminar un detalle de compra con softRemove', async () => {
    repositoryMock.findOne.mockResolvedValue(detalleMock);
    repositoryMock.softRemove.mockResolvedValue(detalleMock);

    expect(await service.remove(1)).toEqual(detalleMock);
    expect(repositoryMock.softRemove).toHaveBeenCalledWith(detalleMock);
  });
});
