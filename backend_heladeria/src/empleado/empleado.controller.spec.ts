import { Test, TestingModule } from '@nestjs/testing';
import { EmpleadoController } from './empleado.controller';
import { EmpleadoService } from './empleado.service';
import { createServiceMock } from '../common/testing/mocks';

describe('EmpleadoController', () => {
  let controller: EmpleadoController;
  const empleado = { id: 1, nombre: 'Carlos', apellido: 'López', idCargo: 1 };
  const serviceMock = createServiceMock();

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [EmpleadoController],
      providers: [{ provide: EmpleadoService, useValue: serviceMock }],
    }).compile();

    controller = module.get<EmpleadoController>(EmpleadoController);
  });

  it('debe estar definido', () => {
    expect(controller).toBeDefined();
  });

  it('debe crear un empleado', async () => {
    const dto = { nombre: 'Carlos', apellido: 'López', idCargo: 1 } as any;
    serviceMock.create.mockResolvedValue(empleado);

    const resultado = await controller.create(dto);
    expect(resultado).toEqual(empleado);
    expect(serviceMock.create).toHaveBeenCalledWith(dto);
  });

  it('debe listar todos los empleados', async () => {
    serviceMock.findAll.mockResolvedValue([empleado]);
    expect(await controller.findAll()).toEqual([empleado]);
  });

  it('debe obtener un empleado convirtiendo el id a número', async () => {
    serviceMock.findOne.mockResolvedValue(empleado);
    const resultado = await controller.findOne('1');
    expect(resultado).toEqual(empleado);
    expect(serviceMock.findOne).toHaveBeenCalledWith(1);
  });

  it('debe actualizar un empleado', async () => {
    const dto = { nombre: 'Carlos M.' } as any;
    serviceMock.update.mockResolvedValue({ ...empleado, ...dto });

    const resultado = await controller.update('1', dto);
    expect(resultado.nombre).toBe('Carlos M.');
    expect(serviceMock.update).toHaveBeenCalledWith(1, dto);
  });

  it('debe eliminar un empleado', async () => {
    serviceMock.remove.mockResolvedValue(undefined);
    const resultado = await controller.remove('1');
    expect(resultado).toBeUndefined();
    expect(serviceMock.remove).toHaveBeenCalledWith(1);
  });
});
