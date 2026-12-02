import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { CompraService } from './compra.service';
import { Compra } from './entities/compra.entity';
import { createRepositoryMock } from '../common/testing/mocks';

describe('CompraService', () => {
  let service: CompraService;
  const repositoryMock = createRepositoryMock();

  const compraMock = { id: 1, idProveedor: 1, idUsuario: 1, totalCompra: 100 };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CompraService,
        { provide: getRepositoryToken(Compra), useValue: repositoryMock },
      ],
    }).compile();

    service = module.get<CompraService>(CompraService);
  });

  it('debe estar definido', () => {
    expect(service).toBeDefined();
  });

  it('debe crear una compra', async () => {
    repositoryMock.save.mockResolvedValue(compraMock);
    expect(await service.create({ idProveedor: 1, idUsuario: 1, totalCompra: 100 } as any)).toEqual(compraMock);
  });

  it('debe listar todas las compras', async () => {
    repositoryMock.find.mockResolvedValue([compraMock]);
    expect(await service.findAll()).toEqual([compraMock]);
  });

  it('debe retornar una compra por id o lanzar NotFoundException', async () => {
    repositoryMock.findOne.mockResolvedValueOnce(compraMock);
    expect(await service.findOne(1)).toEqual(compraMock);

    repositoryMock.findOne.mockResolvedValueOnce(null);
    await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
  });

  it('debe actualizar una compra', async () => {
    repositoryMock.findOne.mockResolvedValue({ ...compraMock });
    repositoryMock.save.mockImplementation((datos) => Promise.resolve(datos));

    const resultado = await service.update(1, { totalCompra: 200 } as any);
    expect(resultado.totalCompra).toBe(200);
  });

  it('debe eliminar una compra con softRemove', async () => {
    repositoryMock.findOne.mockResolvedValue(compraMock);
    repositoryMock.softRemove.mockResolvedValue(compraMock);

    expect(await service.remove(1)).toEqual(compraMock);
    expect(repositoryMock.softRemove).toHaveBeenCalledWith(compraMock);
  });
});
