import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { ProveedorService } from './proveedor.service';
import { Proveedor } from './entities/proveedor.entity';
import { createRepositoryMock } from '../common/testing/mocks';

describe('ProveedorService', () => {
  let service: ProveedorService;
  const repositoryMock = createRepositoryMock();

  const proveedorMock = { id: 1, nit: '123456', email: 'prov@mail.com' };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProveedorService,
        { provide: getRepositoryToken(Proveedor), useValue: repositoryMock },
      ],
    }).compile();

    service = module.get<ProveedorService>(ProveedorService);
  });

  it('debe estar definido', () => {
    expect(service).toBeDefined();
  });

  it('debe crear un proveedor nuevo', async () => {
    repositoryMock.findOneBy.mockResolvedValue(null);
    repositoryMock.save.mockResolvedValue(proveedorMock);

    const resultado = await service.create({ nit: '123456' } as any);
    expect(resultado).toEqual(proveedorMock);
  });

  it('debe lanzar ConflictException si el NIT ya existe', async () => {
    repositoryMock.findOneBy.mockResolvedValue(proveedorMock);
    await expect(service.create({ nit: '123456' } as any)).rejects.toThrow(ConflictException);
  });

  it('debe retornar la lista de proveedores', async () => {
    repositoryMock.find.mockResolvedValue([proveedorMock]);
    expect(await service.findAll()).toEqual([proveedorMock]);
  });

  it('debe retornar un proveedor por su id o lanzar NotFoundException', async () => {
    repositoryMock.findOneBy.mockResolvedValueOnce(proveedorMock);
    expect(await service.findOne(1)).toEqual(proveedorMock);

    repositoryMock.findOneBy.mockResolvedValueOnce(null);
    await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
  });

  it('debe actualizar un proveedor', async () => {
    repositoryMock.findOneBy.mockResolvedValue({ ...proveedorMock });
    repositoryMock.save.mockImplementation((datos) => Promise.resolve(datos));

    const resultado = await service.update(1, { email: 'nuevo@mail.com' } as any);
    expect(resultado.email).toBe('nuevo@mail.com');
  });

  it('debe eliminar un proveedor con softRemove', async () => {
    repositoryMock.findOneBy.mockResolvedValue(proveedorMock);
    repositoryMock.softRemove.mockResolvedValue(proveedorMock);

    expect(await service.remove(1)).toEqual(proveedorMock);
    expect(repositoryMock.softRemove).toHaveBeenCalledWith(proveedorMock);
  });
});
