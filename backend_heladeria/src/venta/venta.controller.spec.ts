import { Test, TestingModule } from '@nestjs/testing';
import { VentaController } from './venta.controller';
import { VentaService } from './venta.service';
import { createServiceMock } from '../common/testing/mocks';

describe('VentaController', () => {
  let controller: VentaController;
  const venta = { id: 1, idCliente: 1, idUsuario: 1, descuento: 0, totalVenta: 50 };
  const serviceMock = createServiceMock();

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [VentaController],
      providers: [{ provide: VentaService, useValue: serviceMock }],
    }).compile();

    controller = module.get<VentaController>(VentaController);
  });

  it('debe estar definido', () => {
    expect(controller).toBeDefined();
  });

  it('debe crear una venta', async () => {
    const dto = { idCliente: 1, idUsuario: 1, detalles: [{ idProducto: 1, cantidad: 2 }] } as any;
    serviceMock.create.mockResolvedValue(venta);

    const resultado = await controller.create(dto);
    expect(resultado).toEqual(venta);
    expect(serviceMock.create).toHaveBeenCalledWith(dto);
  });

  it('debe listar todas las ventas', async () => {
    serviceMock.findAll.mockResolvedValue([venta]);
    expect(await controller.findAll()).toEqual([venta]);
  });

  it('debe obtener una venta convirtiendo el id a número', async () => {
    serviceMock.findOne.mockResolvedValue(venta);
    const resultado = await controller.findOne('1');
    expect(resultado).toEqual(venta);
    expect(serviceMock.findOne).toHaveBeenCalledWith(1);
  });

  it('debe actualizar una venta', async () => {
    const dto = { estado: 'ANULADA' } as any;
    serviceMock.update.mockResolvedValue({ ...venta, ...dto });

    const resultado = await controller.update('1', dto);
    expect(resultado.estado).toBe('ANULADA');
    expect(serviceMock.update).toHaveBeenCalledWith(1, dto);
  });

  it('debe eliminar una venta', async () => {
    serviceMock.remove.mockResolvedValue(venta);
    const resultado = await controller.remove('1');
    expect(resultado).toEqual(venta);
    expect(serviceMock.remove).toHaveBeenCalledWith(1);
  });
});
