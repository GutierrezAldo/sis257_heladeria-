import { Test, TestingModule } from '@nestjs/testing';
import { RolController } from './rol.controller';
import { RolService } from './rol.service';
import { createServiceMock } from '../common/testing/mocks';

describe('RolController', () => {
  let controller: RolController;

  const rol = { id: 1, nombreRol: 'ADMIN' };

  const serviceMock = createServiceMock();

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [RolController],
      providers: [{ provide: RolService, useValue: serviceMock }],
    }).compile();

    controller = module.get<RolController>(RolController);
  });

  it('debe estar definido', () => {
    expect(controller).toBeDefined();
  });

  it('debe crear un rol', async () => {
    const dto = { nombreRol: 'ADMIN' };
    serviceMock.create.mockResolvedValue(rol);

    const resultado = await controller.create(dto as any);

    expect(resultado).toEqual(rol);
    expect(serviceMock.create).toHaveBeenCalledWith(dto);
  });

  it('debe listar todos los roles', async () => {
    serviceMock.findAll.mockResolvedValue([rol]);

    const resultado = await controller.findAll();

    expect(resultado).toEqual([rol]);
  });

  it('debe obtener un rol convirtiendo el id a número', async () => {
    serviceMock.findOne.mockResolvedValue(rol);

    const resultado = await controller.findOne('1');

    expect(resultado).toEqual(rol);
    expect(serviceMock.findOne).toHaveBeenCalledWith(1);
  });

  it('debe actualizar un rol', async () => {
    const dto = { nombreRol: 'VENDEDOR' };
    serviceMock.update.mockResolvedValue({ ...rol, ...dto });

    const resultado = await controller.update('1', dto as any);

    expect(resultado.nombreRol).toBe('VENDEDOR');
    expect(serviceMock.update).toHaveBeenCalledWith(1, dto);
  });

  it('debe eliminar un rol', async () => {
    serviceMock.remove.mockResolvedValue(rol);

    const resultado = await controller.remove('1');

    expect(resultado).toEqual(rol);
    expect(serviceMock.remove).toHaveBeenCalledWith(1);
  });
});
