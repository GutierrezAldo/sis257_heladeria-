import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { PedidoService } from './pedido.service';
import { Pedido } from './entities/pedido.entity';
import { createRepositoryMock } from '../common/testing/mocks';

describe('PedidoService', () => {
  let service: PedidoService;
  const repositoryMock = createRepositoryMock();

  const pedidoMock = { id: 1, idCliente: 1, idEmpleado: 1, estado: 'PENDIENTE' };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PedidoService,
        { provide: getRepositoryToken(Pedido), useValue: repositoryMock },
      ],
    }).compile();

    service = module.get<PedidoService>(PedidoService);
  });

  it('debe estar definido', () => {
    expect(service).toBeDefined();
  });

  it('debe crear un pedido', async () => {
    repositoryMock.save.mockResolvedValue(pedidoMock);
    expect(await service.create({ idCliente: 1, idEmpleado: 1 } as any)).toEqual(pedidoMock);
  });

  it('debe listar todos los pedidos', async () => {
    repositoryMock.find.mockResolvedValue([pedidoMock]);
    expect(await service.findAll()).toEqual([pedidoMock]);
  });

  it('debe retornar un pedido por id o lanzar NotFoundException', async () => {
    repositoryMock.findOne.mockResolvedValueOnce(pedidoMock);
    expect(await service.findOne(1)).toEqual(pedidoMock);

    repositoryMock.findOne.mockResolvedValueOnce(null);
    await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
  });

  it('debe actualizar un pedido', async () => {
    repositoryMock.findOne.mockResolvedValue({ ...pedidoMock });
    repositoryMock.save.mockImplementation((datos) => Promise.resolve(datos));

    const resultado = await service.update(1, { estado: 'ENTREGADO' } as any);
    expect(resultado.estado).toBe('ENTREGADO');
  });

  it('debe eliminar un pedido con softRemove', async () => {
    repositoryMock.findOne.mockResolvedValue(pedidoMock);
    repositoryMock.softRemove.mockResolvedValue(pedidoMock);

    expect(await service.remove(1)).toEqual(pedidoMock);
    expect(repositoryMock.softRemove).toHaveBeenCalledWith(pedidoMock);
  });
});
