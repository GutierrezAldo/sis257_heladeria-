import { Test, TestingModule } from '@nestjs/testing';
import { ProductoController } from './producto.controller';
import { ProductoService } from './producto.service';
import { createServiceMock } from '../common/testing/mocks';

describe('ProductoController', () => {
  let controller: ProductoController;
  const producto = { id: 1, nombre: 'Cono Chocolate', precio: 12, stock: 50, estado: 'ACTIVO' };
  const serviceMock = createServiceMock();

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProductoController],
      providers: [{ provide: ProductoService, useValue: serviceMock }],
    }).compile();

    controller = module.get<ProductoController>(ProductoController);
  });

  it('debe estar definido', () => {
    expect(controller).toBeDefined();
  });

  it('debe crear un producto', async () => {
    const dto = { nombre: 'Cono Chocolate', precio: 12, stock: 50 } as any;
    serviceMock.create.mockResolvedValue(producto);

    const resultado = await controller.create(dto);
    expect(resultado).toEqual(producto);
    expect(serviceMock.create).toHaveBeenCalledWith(dto);
  });

  it('debe listar todos los productos', async () => {
    serviceMock.findAll.mockResolvedValue([producto]);
    expect(await controller.findAll()).toEqual([producto]);
  });

  it('debe obtener un producto convirtiendo el id a número', async () => {
    serviceMock.findOne.mockResolvedValue(producto);
    const resultado = await controller.findOne('1');
    expect(resultado).toEqual(producto);
    expect(serviceMock.findOne).toHaveBeenCalledWith(1);
  });

  it('debe actualizar un producto', async () => {
    const dto = { precio: 15 } as any;
    serviceMock.update.mockResolvedValue({ ...producto, ...dto });

    const resultado = await controller.update('1', dto);
    expect(resultado.precio).toBe(15);
    expect(serviceMock.update).toHaveBeenCalledWith(1, dto);
  });

  it('debe eliminar un producto', async () => {
    serviceMock.remove.mockResolvedValue(undefined);
    const resultado = await controller.remove('1');
    expect(resultado).toBeUndefined();
    expect(serviceMock.remove).toHaveBeenCalledWith(1);
  });
});
