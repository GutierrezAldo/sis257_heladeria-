import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { TamanosService } from './tamanos.service';
import { Tamano } from './entities/tamano.entity';
import { createRepositoryMock } from '../common/testing/mocks';

describe('TamanosService', () => {
  let service: TamanosService;

  const tamano = { id: 1, nombre: 'Grande' };
  const repositoryMock = createRepositoryMock();

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [TamanosService, { provide: getRepositoryToken(Tamano), useValue: repositoryMock }],
    }).compile();

    service = module.get<TamanosService>(TamanosService);
  });

  it('debe estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('debe crear un tamaño nuevo', async () => {
      repositoryMock.findOneBy.mockResolvedValue(null);
      repositoryMock.save.mockResolvedValue(tamano);

      const resultado = await service.create({ nombre: 'Grande' } as any);

      expect(resultado).toEqual(tamano);
      expect(repositoryMock.save).toHaveBeenCalled();
    });

    it('debe lanzar ConflictException si el tamaño ya existe', async () => {
      repositoryMock.findOneBy.mockResolvedValue(tamano);

      await expect(service.create({ nombre: 'Grande' } as any)).rejects.toThrow(ConflictException);
      expect(repositoryMock.save).not.toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('debe retornar la lista de tamaños', async () => {
      repositoryMock.find.mockResolvedValue([tamano]);
      expect(await service.findAll()).toEqual([tamano]);
    });
  });

  describe('findOne', () => {
    it('debe retornar un tamaño por su id', async () => {
      repositoryMock.findOneBy.mockResolvedValue(tamano);
      expect(await service.findOne(1)).toEqual(tamano);
    });

    it('debe lanzar NotFoundException si el tamaño no existe', async () => {
      repositoryMock.findOneBy.mockResolvedValue(null);
      await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('debe actualizar un tamaño', async () => {
      repositoryMock.findOneBy.mockResolvedValue({ ...tamano });
      repositoryMock.save.mockImplementation((datos) => Promise.resolve(datos));

      const resultado = await service.update(1, { nombre: 'Mediano' } as any);
      expect(resultado.nombre).toBe('Mediano');
    });

    it('debe lanzar NotFoundException si el tamaño a actualizar no existe', async () => {
      repositoryMock.findOneBy.mockResolvedValue(null);
      await expect(service.update(99, { nombre: 'X' } as any)).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('debe eliminar un tamaño', async () => {
      repositoryMock.findOneBy.mockResolvedValue(tamano);
      repositoryMock.softRemove.mockResolvedValue(tamano);

      const resultado = await service.remove(1);
      expect(resultado).toEqual(tamano);
      expect(repositoryMock.softRemove).toHaveBeenCalledWith(tamano);
    });

    it('debe lanzar NotFoundException si el tamaño a eliminar no existe', async () => {
      repositoryMock.findOneBy.mockResolvedValue(null);
      await expect(service.remove(99)).rejects.toThrow(NotFoundException);
    });
  });
});
