import { Test, TestingModule } from '@nestjs/testing';
import { UsuarioController } from './usuario.controller';
import { UsuarioService } from './usuario.service';
import { createServiceMock } from '../common/testing/mocks';

describe('UsuarioController', () => {
  let controller: UsuarioController;
  const usuario = { id: 1, usuario: 'admin', estado: 'ACTIVO' };
  const serviceMock = createServiceMock();

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsuarioController],
      providers: [{ provide: UsuarioService, useValue: serviceMock }],
    }).compile();

    controller = module.get<UsuarioController>(UsuarioController);
  });

  it('debe estar definido', () => {
    expect(controller).toBeDefined();
  });

  it('debe crear un usuario', async () => {
    const dto = { usuario: 'admin', clave: '123', idRol: 1, idEmpleado: 1 } as any;
    serviceMock.create.mockResolvedValue(usuario);

    const resultado = await controller.create(dto);
    expect(resultado).toEqual(usuario);
    expect(serviceMock.create).toHaveBeenCalledWith(dto);
  });

  it('debe listar todos los usuarios', async () => {
    serviceMock.findAll.mockResolvedValue([usuario]);
    expect(await controller.findAll()).toEqual([usuario]);
  });

  it('debe obtener un usuario convirtiendo el id a número', async () => {
    serviceMock.findOne.mockResolvedValue(usuario);
    const resultado = await controller.findOne('1');
    expect(resultado).toEqual(usuario);
    expect(serviceMock.findOne).toHaveBeenCalledWith(1);
  });

  it('debe actualizar un usuario', async () => {
    const dto = { usuario: 'nuevo' } as any;
    serviceMock.update.mockResolvedValue({ ...usuario, ...dto });

    const resultado = await controller.update('1', dto);
    expect(resultado.usuario).toBe('nuevo');
    expect(serviceMock.update).toHaveBeenCalledWith(1, dto);
  });

  it('debe eliminar un usuario', async () => {
    serviceMock.remove.mockResolvedValue(usuario);
    const resultado = await controller.remove('1');
    expect(resultado).toEqual(usuario);
    expect(serviceMock.remove).toHaveBeenCalledWith(1);
  });
});
