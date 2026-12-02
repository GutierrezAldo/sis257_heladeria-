import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

describe('AuthController', () => {
  let controller: AuthController;

  const serviceMock = {
    login: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: serviceMock }],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  it('debe estar definido', () => {
    expect(controller).toBeDefined();
  });

  it('debe iniciar sesión y devolver el usuario con access_token', async () => {
    const dto = { usuario: 'admin', clave: '123' };
    const respuesta = { id: 1, usuario: 'admin', access_token: 'jwt-token' };
    serviceMock.login.mockResolvedValue(respuesta);

    const resultado = await controller.login(dto);

    expect(resultado).toEqual(respuesta);
    expect(serviceMock.login).toHaveBeenCalledWith(dto);
  });
});
