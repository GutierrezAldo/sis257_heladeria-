import { Test, TestingModule } from '@nestjs/testing';
import { CargoController } from './cargo.controller';
import { CargoService } from './cargo.service';
import { createServiceMock } from '../common/testing/mocks';

describe('CargoController', () => {
  let controller: CargoController;

  const cargo = { id: 1, nombre: 'Gerente' };

  const serviceMock = createServiceMock();

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [CargoController],
      providers: [{ provide: CargoService, useValue: serviceMock }],
    }).compile();

    controller = module.get<CargoController>(CargoController);
  });

  it('debe estar definido', () => {
    expect(controller).toBeDefined();
  });

  it('debe crear un cargo', async () => {
    const dto = { nombre: 'Gerente' };
    serviceMock.create.mockResolvedValue(cargo);

    const resultado = await controller.create(dto);

    expect(resultado).toEqual(cargo);
    expect(serviceMock.create).toHaveBeenCalledWith(dto);
  });

  it('debe listar todos los cargos', async () => {
    serviceMock.findAll.mockResolvedValue([cargo]);

    const resultado = await controller.findAll();

    expect(resultado).toEqual([cargo]);
  });

  it('debe obtener un cargo convirtiendo el id a número', async () => {
    serviceMock.findOne.mockResolvedValue(cargo);

    const resultado = await controller.findOne('1');

    expect(resultado).toEqual(cargo);
    expect(serviceMock.findOne).toHaveBeenCalledWith(1);
  });

  it('debe actualizar un cargo', async () => {
    const dto = { nombre: 'Administrador' };
    serviceMock.update.mockResolvedValue({ ...cargo, ...dto });

    const resultado = await controller.update('1', dto);

    expect(resultado.nombre).toBe('Administrador');
    expect(serviceMock.update).toHaveBeenCalledWith(1, dto);
  });

  it('debe eliminar un cargo', async () => {
    serviceMock.remove.mockResolvedValue(undefined);

    const resultado = await controller.remove('1');

    expect(resultado).toBeUndefined();
    expect(serviceMock.remove).toHaveBeenCalledWith(1);
  });
});
