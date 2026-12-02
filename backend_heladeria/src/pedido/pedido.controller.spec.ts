import { Test, TestingModule } from '@nestjs/testing';
import { PedidoController } from './pedido.controller';
import { PedidoService } from './pedido.service';
import { createServiceMock } from '../common/testing/mocks';

describe('PedidoController', () => {
  let controller: PedidoController;
  const pedido = { id: 1, idCliente: 1, idEmpleado: 1, estado: 'PENDIENTE' };
  const serviceMock = createServiceMock();

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PedidoController],
      providers: [{ provide: PedidoService, useValue: serviceMock }],
    }).compile();

    controller = module.get<PedidoController>(PedidoController);
  });

  it('debe estar definido', () => {
    expect(controller).toBeDefined();
  });

  it('debe crear un pedido', async () => {
    const dto = { idCliente: 1, idEmpleado: 1 } as any;
    serviceMock.create.mockResolvedValue(pedido);

    const resultado = await controller.create(dto);
    expect(resultado).toEqual(pedido);
    expect(serviceMock.create).toHaveBeenCalledWith(dto);
  });

  it('debe listar todos los pedidos', async () => {
    serviceMock.findAll.mockResolvedValue([pedido]);
    expect(await controller.findAll()).toEqual([pedido]);
  });

  it('debe obtener un pedido convirtiendo el id a número', async () => {
    serviceMock.findOne.mockResolvedValue(pedido);
    const resultado = await controller.findOne('1');
    expect(resultado).toEqual(pedido);
    expect(serviceMock.findOne).toHaveBeenCalledWith(1);
  });

  it('debe actualizar un pedido', async () => {
    const dto = { estado: 'ENTREGADO' } as any;
    serviceMock.update.mockResolvedValue({ ...pedido, ...dto });

    const resultado = await controller.update('1', dto);
    expect(resultado.estado).toBe('ENTREGADO');
    expect(serviceMock.update).toHaveBeenCalledWith(1, dto);
  });

  it('debe eliminar un pedido', async () => {
    serviceMock.remove.mockResolvedValue(pedido);
    const resultado = await controller.remove('1');
    expect(resultado).toEqual(pedido);
    expect(serviceMock.remove).toHaveBeenCalledWith(1);
  });
});
