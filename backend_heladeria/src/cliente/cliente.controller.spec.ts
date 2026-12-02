import { Test, TestingModule } from '@nestjs/testing';
import { ClienteController } from './cliente.controller';
import { ClienteService } from './cliente.service';
import { createServiceMock } from '../common/testing/mocks';

describe('ClienteController', () => {
  let controller: ClienteController;
  const cliente = { id: 1, ci: '1234567', razonSocial: 'Juan Pérez' };
  const serviceMock = {
    ...createServiceMock(),
    buscar: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ClienteController],
      providers: [{ provide: ClienteService, useValue: serviceMock }],
    }).compile();

    controller = module.get<ClienteController>(ClienteController);
  });

  it('debe estar definido', () => {
    expect(controller).toBeDefined();
  });

  it('debe crear un cliente', async () => {
    const dto = { ci: '1234567', razonSocial: 'Juan Pérez' } as any;
    serviceMock.create.mockResolvedValue(cliente);

    const resultado = await controller.create(dto);
    expect(resultado).toEqual(cliente);
    expect(serviceMock.create).toHaveBeenCalledWith(dto);
  });

  it('debe listar todos los clientes', async () => {
    serviceMock.findAll.mockResolvedValue([cliente]);
    expect(await controller.findAll()).toEqual([cliente]);
  });

  it('debe buscar clientes por término', async () => {
    serviceMock.buscar.mockResolvedValue([cliente]);
    const resultado = await controller.buscar('Juan');
    expect(resultado).toEqual([cliente]);
    expect(serviceMock.buscar).toHaveBeenCalledWith('Juan');
  });

  it('debe obtener un cliente convirtiendo el id a número', async () => {
    serviceMock.findOne.mockResolvedValue(cliente);
    const resultado = await controller.findOne('1');
    expect(resultado).toEqual(cliente);
    expect(serviceMock.findOne).toHaveBeenCalledWith(1);
  });

  it('debe actualizar un cliente', async () => {
    const dto = { razonSocial: 'Juan P.' } as any;
    serviceMock.update.mockResolvedValue({ ...cliente, ...dto });

    const resultado = await controller.update('1', dto);
    expect(resultado.razonSocial).toBe('Juan P.');
    expect(serviceMock.update).toHaveBeenCalledWith(1, dto);
  });

  it('debe eliminar un cliente', async () => {
    serviceMock.remove.mockResolvedValue(undefined);
    const resultado = await controller.remove('1');
    expect(resultado).toBeUndefined();
    expect(serviceMock.remove).toHaveBeenCalledWith(1);
  });
});
