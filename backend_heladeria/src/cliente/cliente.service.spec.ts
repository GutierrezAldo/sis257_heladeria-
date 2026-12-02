import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { ClienteService } from './cliente.service';
import { Cliente } from './entities/cliente.entity';
import { createRepositoryMock } from '../common/testing/mocks';

describe('ClienteService', () => {
  let service: ClienteService;
  const repositoryMock = createRepositoryMock();

  const clienteMock = { id: 1, razonSocial: 'Juan Pérez', ci: '1234567' };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ClienteService,
        { provide: getRepositoryToken(Cliente), useValue: repositoryMock },
      ],
    }).compile();

    service = module.get<ClienteService>(ClienteService);
  });

  it('debe estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const dto = { razonSocial: 'Juan Pérez', ci: '1234567' } as any;

    it('debe crear un cliente nuevo', async () => {
      repositoryMock.findOneBy.mockResolvedValue(null);
      repositoryMock.create.mockReturnValue(clienteMock);
      repositoryMock.save.mockResolvedValue(clienteMock);

      expect(await service.create(dto)).toEqual(clienteMock);
    });

    it('debe lanzar ConflictException si el CI ya existe', async () => {
      repositoryMock.findOneBy.mockResolvedValue(clienteMock);
      await expect(service.create(dto)).rejects.toThrow(ConflictException);
      expect(repositoryMock.save).not.toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('debe retornar la lista de clientes', async () => {
      repositoryMock.find.mockResolvedValue([clienteMock]);
      expect(await service.findAll()).toEqual([clienteMock]);
    });
  });

  describe('buscar', () => {
    it('debe buscar clientes por razón social o CI', async () => {
      repositoryMock.find.mockResolvedValue([clienteMock]);
      const resultado = await service.buscar('Juan');
      expect(resultado).toEqual([clienteMock]);
      expect(repositoryMock.find).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('debe retornar un cliente por su id', async () => {
      repositoryMock.findOneBy.mockResolvedValue(clienteMock);
      expect(await service.findOne(1)).toEqual(clienteMock);
    });

    it('debe lanzar NotFoundException si el cliente no existe', async () => {
      repositoryMock.findOneBy.mockResolvedValue(null);
      await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('debe actualizar un cliente', async () => {
      repositoryMock.findOneBy.mockResolvedValue({ ...clienteMock });
      repositoryMock.save.mockImplementation((datos) => Promise.resolve(datos));

      const resultado = await service.update(1, { razonSocial: 'Juan P.' } as any);
      expect(resultado.razonSocial).toBe('Juan P.');
    });

    it('debe lanzar NotFoundException si el cliente a actualizar no existe', async () => {
      repositoryMock.findOneBy.mockResolvedValue(null);
      await expect(service.update(99, {} as any)).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('debe eliminar un cliente', async () => {
      repositoryMock.findOneBy.mockResolvedValue(clienteMock);
      repositoryMock.softRemove.mockResolvedValue(clienteMock);

      await service.remove(1);
      expect(repositoryMock.softRemove).toHaveBeenCalledWith(clienteMock);
    });

    it('debe lanzar NotFoundException si el cliente a eliminar no existe', async () => {
      repositoryMock.findOneBy.mockResolvedValue(null);
      await expect(service.remove(99)).rejects.toThrow(NotFoundException);
    });
  });
});
