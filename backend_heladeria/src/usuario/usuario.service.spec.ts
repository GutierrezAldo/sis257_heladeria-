import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConflictException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { UsuarioService } from './usuario.service';
import { Usuario } from './entities/usuario.entity';
import { createRepositoryMock } from '../common/testing/mocks';

describe('UsuarioService', () => {
  let service: UsuarioService;
  const repositoryMock = createRepositoryMock();

  const usuarioMock = {
    id: 1,
    usuario: 'admin',
    clave: 'hashedPassword',
    estado: 'ACTIVO',
    rol: { id: 1 },
    empleado: { id: 1 },
    validatePassword: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsuarioService,
        { provide: getRepositoryToken(Usuario), useValue: repositoryMock },
      ],
    }).compile();

    service = module.get<UsuarioService>(UsuarioService);
  });

  it('debe estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const dto = { usuario: 'admin', clave: '123', estado: 'ACTIVO', idRol: 1, idEmpleado: 1 } as any;

    it('debe crear un usuario nuevo', async () => {
      repositoryMock.findOneBy.mockResolvedValue(null);
      repositoryMock.save.mockResolvedValue(usuarioMock);

      const resultado = await service.create(dto);
      expect(resultado).toEqual(usuarioMock);
      expect(repositoryMock.save).toHaveBeenCalled();
    });

    it('debe lanzar ConflictException si el nombre de usuario ya existe', async () => {
      repositoryMock.findOneBy.mockResolvedValue(usuarioMock);

      await expect(service.create(dto)).rejects.toThrow(ConflictException);
      expect(repositoryMock.save).not.toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('debe retornar la lista de usuarios', async () => {
      repositoryMock.find.mockResolvedValue([usuarioMock]);
      const resultado = await service.findAll();
      expect(resultado).toEqual([usuarioMock]);
    });
  });

  describe('findOne', () => {
    it('debe retornar un usuario por su id', async () => {
      repositoryMock.findOne.mockResolvedValue(usuarioMock);
      const resultado = await service.findOne(1);
      expect(resultado).toEqual(usuarioMock);
    });

    it('debe lanzar NotFoundException si el usuario no existe', async () => {
      repositoryMock.findOne.mockResolvedValue(null);
      await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('debe actualizar todos los campos enviados', async () => {
      repositoryMock.findOne.mockResolvedValue({ ...usuarioMock });
      repositoryMock.save.mockImplementation((datos) => Promise.resolve(datos));

      const resultado = await service.update(1, {
        usuario: 'nuevo',
        clave: '456',
        estado: 'INACTIVO',
        idRol: 2,
        idEmpleado: 2,
      } as any);

      expect(resultado.usuario).toBe('nuevo');
      expect(resultado.clave).toBe('456');
      expect(resultado.estado).toBe('INACTIVO');
    });

    it('debe conservar los valores si el dto está vacío', async () => {
      repositoryMock.findOne.mockResolvedValue({ ...usuarioMock });
      repositoryMock.save.mockImplementation((datos) => Promise.resolve(datos));

      const resultado = await service.update(1, {} as any);
      expect(resultado.usuario).toBe('admin');
    });

    it('debe lanzar NotFoundException si el usuario a actualizar no existe', async () => {
      repositoryMock.findOne.mockResolvedValue(null);
      await expect(service.update(99, {} as any)).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('debe eliminar un usuario con softRemove', async () => {
      repositoryMock.findOne.mockResolvedValue(usuarioMock);
      repositoryMock.softRemove.mockResolvedValue(usuarioMock);

      const resultado = await service.remove(1);
      expect(resultado).toEqual(usuarioMock);
      expect(repositoryMock.softRemove).toHaveBeenCalledWith(usuarioMock);
    });

    it('debe lanzar NotFoundException si el usuario a eliminar no existe', async () => {
      repositoryMock.findOne.mockResolvedValue(null);
      await expect(service.remove(99)).rejects.toThrow(NotFoundException);
    });
  });

  describe('validate', () => {
    it('debe validar credenciales correctas y limpiar la clave', async () => {
      const user = { ...usuarioMock, validatePassword: jest.fn().mockResolvedValue(true) };
      repositoryMock.findOne.mockResolvedValue(user);

      const resultado = await service.validate('admin', '123');
      expect(resultado.clave).toBe('');
    });

    it('debe lanzar NotFoundException si el usuario no existe', async () => {
      repositoryMock.findOne.mockResolvedValue(null);
      await expect(service.validate('noexiste', '123')).rejects.toThrow(NotFoundException);
    });

    it('debe lanzar UnauthorizedException si la clave es incorrecta', async () => {
      const user = { ...usuarioMock, validatePassword: jest.fn().mockResolvedValue(false) };
      repositoryMock.findOne.mockResolvedValue(user);

      await expect(service.validate('admin', 'mal')).rejects.toThrow(UnauthorizedException);
    });
  });
});
