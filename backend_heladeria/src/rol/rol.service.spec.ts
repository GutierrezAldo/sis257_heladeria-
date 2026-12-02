import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { RolService } from './rol.service';
import { Rol } from './entities/rol.entity';
import { createRepositoryMock } from '../common/testing/mocks';

describe('RolService', () => {
  let service: RolService;

  const rol = { id: 1, nombreRol: 'ADMIN' };
  const repositoryMock = createRepositoryMock();

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [RolService, { provide: getRepositoryToken(Rol), useValue: repositoryMock }],
    }).compile();

    service = module.get<RolService>(RolService);
  });

  it('debe estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('debe crear un rol nuevo', async () => {
      repositoryMock.findOneBy.mockResolvedValue(null);
      repositoryMock.save.mockResolvedValue(rol);

      const resultado = await service.create({ nombreRol: 'ADMIN' } as any);

      expect(resultado).toEqual(rol);
      expect(repositoryMock.save).toHaveBeenCalled();
    });

    it('debe lanzar ConflictException si el rol ya existe', async () => {
      repositoryMock.findOneBy.mockResolvedValue(rol);

      await expect(service.create({ nombreRol: 'ADMIN' } as any)).rejects.toThrow(ConflictException);
      expect(repositoryMock.save).not.toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('debe retornar la lista de roles', async () => {
      repositoryMock.find.mockResolvedValue([rol]);
      expect(await service.findAll()).toEqual([rol]);
    });
  });

  describe('findOne', () => {
    it('debe retornar un rol por su id', async () => {
      repositoryMock.findOneBy.mockResolvedValue(rol);
      expect(await service.findOne(1)).toEqual(rol);
    });

    it('debe lanzar NotFoundException si el rol no existe', async () => {
      repositoryMock.findOneBy.mockResolvedValue(null);
      await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('debe actualizar un rol', async () => {
      repositoryMock.findOneBy.mockResolvedValue({ ...rol });
      repositoryMock.save.mockImplementation((datos) => Promise.resolve(datos));

      const resultado = await service.update(1, { nombreRol: 'VENDEDOR' } as any);
      expect(resultado.nombreRol).toBe('VENDEDOR');
    });

    it('debe lanzar NotFoundException si el rol a actualizar no existe', async () => {
      repositoryMock.findOneBy.mockResolvedValue(null);
      await expect(service.update(99, { nombreRol: 'X' } as any)).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('debe eliminar un rol', async () => {
      repositoryMock.findOneBy.mockResolvedValue(rol);
      repositoryMock.softRemove.mockResolvedValue(rol);

      const resultado = await service.remove(1);
      expect(resultado).toEqual(rol);
      expect(repositoryMock.softRemove).toHaveBeenCalledWith(rol);
    });

    it('debe lanzar NotFoundException si el rol a eliminar no existe', async () => {
      repositoryMock.findOneBy.mockResolvedValue(null);
      await expect(service.remove(99)).rejects.toThrow(NotFoundException);
    });
  });
});
