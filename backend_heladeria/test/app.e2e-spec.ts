import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe, VersioningType } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { CargoController } from '../src/cargo/cargo.controller';
import { CargoService } from '../src/cargo/cargo.service';
import { AuthController } from '../src/auth/auth.controller';
import { AuthService } from '../src/auth/auth.service';
import { JwtAuthGuard } from '../src/auth/guards/jwt-auth.guard';
import { createServiceMock } from '../src/common/testing/mocks';

describe('API Heladería (e2e)', () => {
  let app: INestApplication<App>;

  const cargoServiceMock = createServiceMock();
  const authServiceMock = { login: jest.fn() };

  beforeEach(async () => {
    jest.clearAllMocks();

    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [CargoController, AuthController],
      providers: [
        { provide: CargoService, useValue: cargoServiceMock },
        { provide: AuthService, useValue: authServiceMock },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
    app.setGlobalPrefix('api');
    app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('POST /api/v1/auth/login - debe autenticar usuario', async () => {
    authServiceMock.login.mockResolvedValue({ id: 1, usuario: 'admin', access_token: 'jwt' });

    return request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ usuario: 'admin', clave: '123' })
      .expect(200)
      .expect((res) => {
        expect(res.body.access_token).toBe('jwt');
      });
  });

  it('GET /api/v1/cargos - debe listar cargos en la ruta versionada', async () => {
    const lista = [{ id: 1, nombre: 'Gerente' }];
    cargoServiceMock.findAll.mockResolvedValue(lista);

    return request(app.getHttpServer())
      .get('/api/v1/cargos')
      .expect(200)
      .expect(lista);
  });

  it('POST /api/v1/cargos - debe rechazar payload inválido (ValidationPipe)', async () => {
    return request(app.getHttpServer())
      .post('/api/v1/cargos')
      .send({})
      .expect(400);
  });
});
