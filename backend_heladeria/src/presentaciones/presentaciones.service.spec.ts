import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { PresentacionesService } from './presentaciones.service';
import { Presentacion } from './entities/presentacion.entity';
import { createRepositoryMock } from '../common/testing/mocks';

describe('PresentacionesService', () => {
  let service: PresentacionesService;

  const presentacion = { id: 1, nombre: 'Caja' };
  const repositoryMock = createRepositoryMock();

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [PresentacionesService, { provide: getRepositoryToken(Presentacion), useValue: repositoryMock }],
    }).compile();

    service = module.get<PresentacionesService>(PresentacionesService);
  });

  it('debe estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('debe crear una presentación nueva', async () => {
      repositoryMock.findOneBy.mockResolvedValue(null);
      repositoryMock.save.mockResolvedValue(presentacion);

      const resultado = await service.create({ nombre: 'Caja' } as any);

      expect(resultado).toEqual(presentacion);
      expect(repositoryMock.save).toHaveBeenCalled();
    });

    it('debe lanzar ConflictException si la presentación ya existe', async () => {
      repositoryMock.findOneBy.mockResolvedValue(presentacion);

      await expect(service.create({ nombre: 'Caja' } as any)).rejects.toThrow(ConflictException);
      expect(repositoryMock.save).not.toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('debe retornar la lista de presentaciones', async () => {
      repositoryMock.find.mockResolvedValue([presentacion]);
      expect(await service.findAll()).toEqual([presentacion]);
    });
  });

  describe('findOne', () => {
    it('debe retornar una presentación por su id', async () => {
      repositoryMock.findOneBy.mockResolvedValue(presentacion);
      expect(await service.findOne(1)).toEqual(presentacion);
    });

    it('debe lanzar NotFoundException si la presentación no existe', async () => {
      repositoryMock.findOneBy.mockResolvedValue(null);
      await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('debe actualizar una presentación', async () => {
      repositoryMock.findOneBy.mockResolvedValue({ ...presentacion });
      repositoryMock.save.mockImplementation((datos) => Promise.resolve(datos));

      const resultado = await service.update(1, { nombre: 'Frasco' } as any);
      expect(resultado.nombre).toBe('Frasco');
    });

    it('debe lanzar NotFoundException si la presentación a actualizar no existe', async () => {
      repositoryMock.findOneBy.mockResolvedValue(null);
      await expect(service.update(99, { nombre: 'X' } as any)).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('debe eliminar una presentación', async () => {
      repositoryMock.findOneBy.mockResolvedValue(presentacion);
      repositoryMock.softRemove.mockResolvedValue(presentacion);

      const resultado = await service.remove(1);
      expect(resultado).toEqual(presentacion);
      expect(repositoryMock.softRemove).toHaveBeenCalledWith(presentacion);
    });

    it('debe lanzar NotFoundException si la presentación a eliminar no existe', async () => {
      repositoryMock.findOneBy.mockResolvedValue(null);
      await expect(service.remove(99)).rejects.toThrow(NotFoundException);
    });
  });
});
