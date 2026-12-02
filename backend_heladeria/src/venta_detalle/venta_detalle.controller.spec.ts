import { Test, TestingModule } from '@nestjs/testing';
import { VentaDetalleController } from './venta_detalle.controller';
import { VentaDetalleService } from './venta_detalle.service';
import { createServiceMock } from '../common/testing/mocks';

describe('VentaDetalleController', () => {
  let controller: VentaDetalleController;
  const detalle = { id: 1, idVenta: 1, idProducto: 1, cantidad: 2, total: 30 };
  const serviceMock = createServiceMock();

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [VentaDetalleController],
      providers: [{ provide: VentaDetalleService, useValue: serviceMock }],
    }).compile();

    controller = module.get<VentaDetalleController>(VentaDetalleController);
  });

  it('debe estar definido', () => {
    expect(controller).toBeDefined();
  });

  it('debe crear un detalle de venta', async () => {
    const dto = { idVenta: 1, idProducto: 1, cantidad: 2 } as any;
    serviceMock.create.mockResolvedValue(detalle);

    const resultado = await controller.create(dto);
    expect(resultado).toEqual(detalle);
    expect(serviceMock.create).toHaveBeenCalledWith(dto);
  });

  it('debe listar todos los detalles de venta', async () => {
    serviceMock.findAll.mockResolvedValue([detalle]);
    expect(await controller.findAll()).toEqual([detalle]);
  });

  it('debe obtener un detalle de venta convirtiendo el id a número', async () => {
    serviceMock.findOne.mockResolvedValue(detalle);
    const resultado = await controller.findOne('1');
    expect(resultado).toEqual(detalle);
    expect(serviceMock.findOne).toHaveBeenCalledWith(1);
  });

  it('debe actualizar un detalle de venta', async () => {
    const dto = { cantidad: 4 } as any;
    serviceMock.update.mockResolvedValue({ ...detalle, ...dto });

    const resultado = await controller.update('1', dto);
    expect(resultado.cantidad).toBe(4);
    expect(serviceMock.update).toHaveBeenCalledWith(1, dto);
  });

  it('debe eliminar un detalle de venta', async () => {
    serviceMock.remove.mockResolvedValue(detalle);
    const resultado = await controller.remove('1');
    expect(resultado).toEqual(detalle);
    expect(serviceMock.remove).toHaveBeenCalledWith(1);
  });
});
