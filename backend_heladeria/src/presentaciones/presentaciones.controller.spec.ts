import { Test, TestingModule } from '@nestjs/testing';
import { PresentacionesController } from './presentaciones.controller';
import { PresentacionesService } from './presentaciones.service';
import { createServiceMock } from '../common/testing/mocks';

describe('PresentacionesController', () => {
  let controller: PresentacionesController;

  const presentacion = { id: 1, nombre: 'Caja' };

  const serviceMock = createServiceMock();

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [PresentacionesController],
      providers: [{ provide: PresentacionesService, useValue: serviceMock }],
    }).compile();

    controller = module.get<PresentacionesController>(PresentacionesController);
  });

  it('debe estar definido', () => {
    expect(controller).toBeDefined();
  });

  it('debe crear una presentación', async () => {
    const dto = { nombre: 'Caja' };
    serviceMock.create.mockResolvedValue(presentacion);

    const resultado = await controller.create(dto as any);

    expect(resultado).toEqual(presentacion);
    expect(serviceMock.create).toHaveBeenCalledWith(dto);
  });

  it('debe listar todas las presentaciones', async () => {
    serviceMock.findAll.mockResolvedValue([presentacion]);

    const resultado = await controller.findAll();

    expect(resultado).toEqual([presentacion]);
  });

  it('debe obtener una presentación convirtiendo el id a número', async () => {
    serviceMock.findOne.mockResolvedValue(presentacion);

    const resultado = await controller.findOne('1');

    expect(resultado).toEqual(presentacion);
    expect(serviceMock.findOne).toHaveBeenCalledWith(1);
  });

  it('debe actualizar una presentación', async () => {
    const dto = { nombre: 'Frasco' };
    serviceMock.update.mockResolvedValue({ ...presentacion, ...dto });

    const resultado = await controller.update('1', dto as any);

    expect(resultado.nombre).toBe('Frasco');
    expect(serviceMock.update).toHaveBeenCalledWith(1, dto);
  });

  it('debe eliminar una presentación', async () => {
    serviceMock.remove.mockResolvedValue(presentacion);

    const resultado = await controller.remove('1');

    expect(resultado).toEqual(presentacion);
    expect(serviceMock.remove).toHaveBeenCalledWith(1);
  });
});
