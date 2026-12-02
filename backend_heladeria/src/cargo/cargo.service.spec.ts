import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { CargoService } from './cargo.service';
import { Cargo } from './entities/cargo.entity';
import { createRepositoryMock } from '../common/testing/mocks';

describe('CargoService', () => {
  let service: CargoService;

  const cargo = { id: 1, nombre: 'Gerente' };
  const repositoryMock = createRepositoryMock();

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [CargoService, { provide: getRepositoryToken(Cargo), useValue: repositoryMock }],
    }).compile();

    service = module.get<CargoService>(CargoService);
  });

  it('debe estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('debe crear un cargo nuevo', async () => {
      const dto = { nombre: 'Gerente' };
      repositoryMock.findOneBy.mockResolvedValue(null);
      repositoryMock.create.mockReturnValue(dto);
      repositoryMock.save.mockResolvedValue(cargo);

      const resultado = await service.create(dto as any);

      expect(resultado).toEqual(cargo);
      expect(repositoryMock.save).toHaveBeenCalledWith(dto);
    });

    it('debe lanzar ConflictException si el cargo ya existe', async () => {
      repositoryMock.findOneBy.mockResolvedValue(cargo);

      await expect(service.create({ nombre: 'Gerente' } as any)).rejects.toThrow(ConflictException);
      expect(repositoryMock.save).not.toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('debe retornar la lista de cargos', async () => {
      repositoryMock.find.mockResolvedValue([cargo]);

      const resultado = await service.findAll();

      expect(resultado).toEqual([cargo]);
    });
  });

  describe('findOne', () => {
    it('debe retornar un cargo por su id', async () => {
      repositoryMock.findOneBy.mockResolvedValue(cargo);

      const resultado = await service.findOne(1);

      expect(resultado).toEqual(cargo);
      expect(repositoryMock.findOneBy).toHaveBeenCalledWith({ id: 1 });
    });

    it('debe lanzar NotFoundException si el cargo no existe', async () => {
      repositoryMock.findOneBy.mockResolvedValue(null);

      await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('debe actualizar un cargo', async () => {
      repositoryMock.findOneBy.mockResolvedValue({ ...cargo });
      repositoryMock.save.mockImplementation((datos) => Promise.resolve(datos));

      const resultado = await service.update(1, { nombre: 'Administrador' } as any);

      expect(resultado.nombre).toBe('Administrador');
    });

    it('debe lanzar NotFoundException si el cargo a actualizar no existe', async () => {
      repositoryMock.findOneBy.mockResolvedValue(null);

      await expect(service.update(99, { nombre: 'X' } as any)).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('debe eliminar un cargo', async () => {
      repositoryMock.findOneBy.mockResolvedValue(cargo);
      repositoryMock.remove.mockResolvedValue(undefined);

      await service.remove(1);

      expect(repositoryMock.remove).toHaveBeenCalledWith(cargo);
    });

    it('debe lanzar NotFoundException si el cargo a eliminar no existe', async () => {
      repositoryMock.findOneBy.mockResolvedValue(null);

      await expect(service.remove(99)).rejects.toThrow(NotFoundException);
    });
  });
});
