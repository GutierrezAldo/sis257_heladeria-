import { Test, TestingModule } from '@nestjs/testing';
import { CompraDetalleController } from './compra_detalle.controller';
import { CompraDetalleService } from './compra_detalle.service';
import { createServiceMock } from '../common/testing/mocks';

describe('CompraDetalleController', () => {
  let controller: CompraDetalleController;
  const detalle = { id: 1, idCompra: 1, idProducto: 1, cantidad: 5, subtotal: 50 };
  const serviceMock = createServiceMock();

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CompraDetalleController],
      providers: [{ provide: CompraDetalleService, useValue: serviceMock }],
    }).compile();

    controller = module.get<CompraDetalleController>(CompraDetalleController);
  });

  it('debe estar definido', () => {
    expect(controller).toBeDefined();
  });

  it('debe crear un detalle de compra', async () => {
    const dto = { idCompra: 1, idProducto: 1, cantidad: 5 } as any;
    serviceMock.create.mockResolvedValue(detalle);

    const resultado = await controller.create(dto);
    expect(resultado).toEqual(detalle);
    expect(serviceMock.create).toHaveBeenCalledWith(dto);
  });

  it('debe listar todos los detalles de compra', async () => {
    serviceMock.findAll.mockResolvedValue([detalle]);
    expect(await controller.findAll()).toEqual([detalle]);
  });

  it('debe obtener un detalle de compra convirtiendo el id a número', async () => {
    serviceMock.findOne.mockResolvedValue(detalle);
    const resultado = await controller.findOne('1');
    expect(resultado).toEqual(detalle);
    expect(serviceMock.findOne).toHaveBeenCalledWith(1);
  });

  it('debe actualizar un detalle de compra', async () => {
    const dto = { cantidad: 10 } as any;
    serviceMock.update.mockResolvedValue({ ...detalle, ...dto });

    const resultado = await controller.update('1', dto);
    expect(resultado.cantidad).toBe(10);
    expect(serviceMock.update).toHaveBeenCalledWith(1, dto);
  });

  it('debe eliminar un detalle de compra', async () => {
    serviceMock.remove.mockResolvedValue(detalle);
    const resultado = await controller.remove('1');
    expect(resultado).toEqual(detalle);
    expect(serviceMock.remove).toHaveBeenCalledWith(1);
  });
});
