import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { EmpleadoService } from './empleado.service';
import { Empleado } from './entities/empleado.entity';
import { createRepositoryMock } from '../common/testing/mocks';

describe('EmpleadoService', () => {
  let service: EmpleadoService;
  const repositoryMock = createRepositoryMock();

  const empleadoMock = { id: 1, nombre: 'Carlos', apellido: 'López', cargo: { id: 1 } };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EmpleadoService,
        { provide: getRepositoryToken(Empleado), useValue: repositoryMock },
      ],
    }).compile();

    service = module.get<EmpleadoService>(EmpleadoService);
  });

  it('debe estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const dto = { nombre: 'Carlos', apellido: 'López', idCargo: 1 } as any;

    it('debe crear un empleado nuevo', async () => {
      repositoryMock.findOneBy.mockResolvedValue(null);
      repositoryMock.create.mockReturnValue(empleadoMock);
      repositoryMock.save.mockResolvedValue(empleadoMock);

      expect(await service.create(dto)).toEqual(empleadoMock);
    });

    it('debe lanzar ConflictException si el empleado ya existe', async () => {
      repositoryMock.findOneBy.mockResolvedValue(empleadoMock);
      await expect(service.create(dto)).rejects.toThrow(ConflictException);
      expect(repositoryMock.save).not.toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('debe retornar la lista de empleados', async () => {
      repositoryMock.find.mockResolvedValue([empleadoMock]);
      expect(await service.findAll()).toEqual([empleadoMock]);
    });
  });

  describe('findOne', () => {
    it('debe retornar un empleado por su id', async () => {
      repositoryMock.findOneBy.mockResolvedValue(empleadoMock);
      expect(await service.findOne(1)).toEqual(empleadoMock);
    });

    it('debe lanzar NotFoundException si el empleado no existe', async () => {
      repositoryMock.findOneBy.mockResolvedValue(null);
      await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('debe actualizar un empleado', async () => {
      repositoryMock.findOneBy.mockResolvedValue({ ...empleadoMock });
      repositoryMock.save.mockImplementation((datos) => Promise.resolve(datos));

      const resultado = await service.update(1, { nombre: 'Carlos M.' } as any);
      expect(resultado.nombre).toBe('Carlos M.');
    });

    it('debe lanzar NotFoundException si el empleado a actualizar no existe', async () => {
      repositoryMock.findOneBy.mockResolvedValue(null);
      await expect(service.update(99, {} as any)).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('debe eliminar un empleado', async () => {
      repositoryMock.findOneBy.mockResolvedValue(empleadoMock);
      repositoryMock.softRemove.mockResolvedValue(empleadoMock);

      await service.remove(1);
      expect(repositoryMock.softRemove).toHaveBeenCalledWith(empleadoMock);
    });

    it('debe lanzar NotFoundException si el empleado a eliminar no existe', async () => {
      repositoryMock.findOneBy.mockResolvedValue(null);
      await expect(service.remove(99)).rejects.toThrow(NotFoundException);
    });
  });
});
