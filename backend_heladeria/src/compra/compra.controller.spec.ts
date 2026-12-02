import { Test, TestingModule } from '@nestjs/testing';
import { CompraController } from './compra.controller';
import { CompraService } from './compra.service';
import { createServiceMock } from '../common/testing/mocks';

describe('CompraController', () => {
  let controller: CompraController;
  const compra = { id: 1, idProveedor: 1, idUsuario: 1, totalCompra: 100 };
  const serviceMock = createServiceMock();

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CompraController],
      providers: [{ provide: CompraService, useValue: serviceMock }],
    }).compile();

    controller = module.get<CompraController>(CompraController);
  });

  it('debe estar definido', () => {
    expect(controller).toBeDefined();
  });

  it('debe crear una compra', async () => {
    const dto = { idProveedor: 1, idUsuario: 1, totalCompra: 100 } as any;
    serviceMock.create.mockResolvedValue(compra);

    const resultado = await controller.create(dto);
    expect(resultado).toEqual(compra);
    expect(serviceMock.create).toHaveBeenCalledWith(dto);
  });

  it('debe listar todas las compras', async () => {
    serviceMock.findAll.mockResolvedValue([compra]);
    expect(await controller.findAll()).toEqual([compra]);
  });

  it('debe obtener una compra convirtiendo el id a número', async () => {
    serviceMock.findOne.mockResolvedValue(compra);
    const resultado = await controller.findOne('1');
    expect(resultado).toEqual(compra);
    expect(serviceMock.findOne).toHaveBeenCalledWith(1);
  });

  it('debe actualizar una compra', async () => {
    const dto = { totalCompra: 200 } as any;
    serviceMock.update.mockResolvedValue({ ...compra, ...dto });

    const resultado = await controller.update('1', dto);
    expect(resultado.totalCompra).toBe(200);
    expect(serviceMock.update).toHaveBeenCalledWith(1, dto);
  });

  it('debe eliminar una compra', async () => {
    serviceMock.remove.mockResolvedValue(compra);
    const resultado = await controller.remove('1');
    expect(resultado).toEqual(compra);
    expect(serviceMock.remove).toHaveBeenCalledWith(1);
  });
});
