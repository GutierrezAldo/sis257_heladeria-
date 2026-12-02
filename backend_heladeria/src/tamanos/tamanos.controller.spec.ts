import { Test, TestingModule } from '@nestjs/testing';
import { TamanosController } from './tamanos.controller';
import { TamanosService } from './tamanos.service';
import { createServiceMock } from '../common/testing/mocks';

describe('TamanosController', () => {
  let controller: TamanosController;

  const tamano = { id: 1, nombre: 'Grande' };

  const serviceMock = createServiceMock();

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [TamanosController],
      providers: [{ provide: TamanosService, useValue: serviceMock }],
    }).compile();

    controller = module.get<TamanosController>(TamanosController);
  });

  it('debe estar definido', () => {
    expect(controller).toBeDefined();
  });

  it('debe crear un tamaño', async () => {
    const dto = { nombre: 'Grande' };
    serviceMock.create.mockResolvedValue(tamano);

    const resultado = await controller.create(dto as any);

    expect(resultado).toEqual(tamano);
    expect(serviceMock.create).toHaveBeenCalledWith(dto);
  });

  it('debe listar todos los tamaños', async () => {
    serviceMock.findAll.mockResolvedValue([tamano]);

    const resultado = await controller.findAll();

    expect(resultado).toEqual([tamano]);
  });

  it('debe obtener un tamaño convirtiendo el id a número', async () => {
    serviceMock.findOne.mockResolvedValue(tamano);

    const resultado = await controller.findOne('1');

    expect(resultado).toEqual(tamano);
    expect(serviceMock.findOne).toHaveBeenCalledWith(1);
  });

  it('debe actualizar un tamaño', async () => {
    const dto = { nombre: 'Mediano' };
    serviceMock.update.mockResolvedValue({ ...tamano, ...dto });

    const resultado = await controller.update('1', dto as any);

    expect(resultado.nombre).toBe('Mediano');
    expect(serviceMock.update).toHaveBeenCalledWith(1, dto);
  });

  it('debe eliminar un tamaño', async () => {
    serviceMock.remove.mockResolvedValue(tamano);

    const resultado = await controller.remove('1');

    expect(resultado).toEqual(tamano);
    expect(serviceMock.remove).toHaveBeenCalledWith(1);
  });
});
