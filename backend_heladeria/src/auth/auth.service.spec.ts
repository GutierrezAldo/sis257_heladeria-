import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { UsuarioService } from '../usuario/usuario.service';

describe('AuthService', () => {
  let service: AuthService;
  const mockUsuarioService = {
    validate: jest.fn(),
    findOne: jest.fn(),
  };
  const mockJwtService = {
    signAsync: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsuarioService, useValue: mockUsuarioService },
        { provide: JwtService, useValue: mockJwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('debería iniciar sesión y retornar usuario con access_token', async () => {
    const usuarioMock = { id: 1, usuario: 'admin' };
    mockUsuarioService.validate.mockResolvedValue(usuarioMock);
    mockJwtService.signAsync.mockResolvedValue('jwt-token-mock');

    const result = await service.login({ usuario: 'admin', clave: '123' });

    expect(mockUsuarioService.validate).toHaveBeenCalledWith('admin', '123');
    expect(mockJwtService.signAsync).toHaveBeenCalledWith(
      { sub: 1 },
      expect.objectContaining({
        secret: expect.any(String),
        expiresIn: expect.any(String),
      }),
    );
    expect(result).toEqual({ ...usuarioMock, access_token: 'jwt-token-mock' });
  });

  it('debería verificar el payload y retornar el usuario', async () => {
    const usuarioMock = { id: 1, usuario: 'admin' };
    mockUsuarioService.findOne.mockResolvedValue(usuarioMock);

    const result = await service.verifyPayload({ sub: 1 });
    expect(result).toEqual(usuarioMock);
    expect(mockUsuarioService.findOne).toHaveBeenCalledWith(1);
  });

  it('debería lanzar UnauthorizedException si el usuario del payload no existe', async () => {
    mockUsuarioService.findOne.mockRejectedValue(new Error('No encontrado'));

    await expect(service.verifyPayload({ sub: 99 })).rejects.toThrow(
      UnauthorizedException,
    );
  });
});
