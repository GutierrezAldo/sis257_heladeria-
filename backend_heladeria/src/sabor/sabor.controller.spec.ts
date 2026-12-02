import { Test, TestingModule } from '@nestjs/testing';
import { SaborController } from './sabor.controller';
import { SaborService } from './sabor.service';
import { createServiceMock } from '../common/testing/mocks';

describe('SaborController', () => {
  let controller: SaborController;
  const sabor = { id: 1, nombre: 'Chocolate' };
  const serviceMock = createServiceMock();

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SaborController],
      providers: [{ provide: SaborService, useValue: serviceMock }],
    }).compile();

    controller = module.get<SaborController>(SaborController);
  });

  it('debe estar definido', () => {
    expect(controller).toBeDefined();
  });

  it('debe crear un sabor', async () => {
    const dto = { nombre: 'Chocolate' } as any;
    serviceMock.create.mockResolvedValue(sabor);

    const resultado = await controller.create(dto);
    expect(resultado).toEqual(sabor);
    expect(serviceMock.create).toHaveBeenCalledWith(dto);
  });

  it('debe listar todos los sabores', async () => {
    serviceMock.findAll.mockResolvedValue([sabor]);
    expect(await controller.findAll()).toEqual([sabor]);
  });

  it('debe obtener un sabor convirtiendo el id a número', async () => {
    serviceMock.findOne.mockResolvedValue(sabor);
    const resultado = await controller.findOne('1');
    expect(resultado).toEqual(sabor);
    expect(serviceMock.findOne).toHaveBeenCalledWith(1);
  });

  it('debe actualizar un sabor', async () => {
    const dto = { nombre: 'Vainilla' } as any;
    serviceMock.update.mockResolvedValue({ ...sabor, ...dto });

    const resultado = await controller.update('1', dto);
    expect(resultado.nombre).toBe('Vainilla');
    expect(serviceMock.update).toHaveBeenCalledWith(1, dto);
  });

  it('debe eliminar un sabor', async () => {
    serviceMock.remove.mockResolvedValue(sabor);
    const resultado = await controller.remove('1');
    expect(resultado).toEqual(sabor);
    expect(serviceMock.remove).toHaveBeenCalledWith(1);
  });
});
