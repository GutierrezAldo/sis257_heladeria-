import { Test, TestingModule } from '@nestjs/testing';
import { ProveedorController } from './proveedor.controller';
import { ProveedorService } from './proveedor.service';
import { createServiceMock } from '../common/testing/mocks';

describe('ProveedorController', () => {
  let controller: ProveedorController;
  const proveedor = { id: 1, nit: '123456', email: 'prov@mail.com' };
  const serviceMock = createServiceMock();

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProveedorController],
      providers: [{ provide: ProveedorService, useValue: serviceMock }],
    }).compile();

    controller = module.get<ProveedorController>(ProveedorController);
  });

  it('debe estar definido', () => {
    expect(controller).toBeDefined();
  });

  it('debe crear un proveedor', async () => {
    const dto = { nit: '123456', email: 'prov@mail.com' } as any;
    serviceMock.create.mockResolvedValue(proveedor);

    const resultado = await controller.create(dto);
    expect(resultado).toEqual(proveedor);
    expect(serviceMock.create).toHaveBeenCalledWith(dto);
  });

  it('debe listar todos los proveedores', async () => {
    serviceMock.findAll.mockResolvedValue([proveedor]);
    expect(await controller.findAll()).toEqual([proveedor]);
  });

  it('debe obtener un proveedor convirtiendo el id a número', async () => {
    serviceMock.findOne.mockResolvedValue(proveedor);
    const resultado = await controller.findOne('1');
    expect(resultado).toEqual(proveedor);
    expect(serviceMock.findOne).toHaveBeenCalledWith(1);
  });

  it('debe actualizar un proveedor', async () => {
    const dto = { email: 'nuevo@mail.com' } as any;
    serviceMock.update.mockResolvedValue({ ...proveedor, ...dto });

    const resultado = await controller.update('1', dto);
    expect(resultado.email).toBe('nuevo@mail.com');
    expect(serviceMock.update).toHaveBeenCalledWith(1, dto);
  });

  it('debe eliminar un proveedor', async () => {
    serviceMock.remove.mockResolvedValue(proveedor);
    const resultado = await controller.remove('1');
    expect(resultado).toEqual(proveedor);
    expect(serviceMock.remove).toHaveBeenCalledWith(1);
  });
});
