import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { SaborService } from './sabor.service';
import { Sabor } from './entities/sabor.entity';
import { createRepositoryMock } from '../common/testing/mocks';

describe('SaborService', () => {
  let service: SaborService;
  const repositoryMock = createRepositoryMock();

  const saborMock = { id: 1, nombre: 'Chocolate' };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SaborService,
        { provide: getRepositoryToken(Sabor), useValue: repositoryMock },
      ],
    }).compile();

    service = module.get<SaborService>(SaborService);
  });

  it('debe estar definido', () => {
    expect(service).toBeDefined();
  });

  it('debe crear un sabor nuevo', async () => {
    repositoryMock.findOneBy.mockResolvedValue(null);
    repositoryMock.save.mockResolvedValue(saborMock);

    const resultado = await service.create({ nombre: 'Chocolate' } as any);
    expect(resultado).toEqual(saborMock);
  });

  it('debe lanzar ConflictException si el sabor ya existe', async () => {
    repositoryMock.findOneBy.mockResolvedValue(saborMock);
    await expect(service.create({ nombre: 'Chocolate' } as any)).rejects.toThrow(ConflictException);
  });

  it('debe retornar la lista de sabores', async () => {
    repositoryMock.find.mockResolvedValue([saborMock]);
    expect(await service.findAll()).toEqual([saborMock]);
  });

  it('debe retornar un sabor por su id o lanzar NotFoundException', async () => {
    repositoryMock.findOneBy.mockResolvedValueOnce(saborMock);
    expect(await service.findOne(1)).toEqual(saborMock);

    repositoryMock.findOneBy.mockResolvedValueOnce(null);
    await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
  });

  it('debe actualizar un sabor', async () => {
    repositoryMock.findOneBy.mockResolvedValue({ ...saborMock });
    repositoryMock.save.mockImplementation((datos) => Promise.resolve(datos));

    const resultado = await service.update(1, { nombre: 'Vainilla' } as any);
    expect(resultado.nombre).toBe('Vainilla');
  });

  it('debe eliminar un sabor con softRemove', async () => {
    repositoryMock.findOneBy.mockResolvedValue(saborMock);
    repositoryMock.softRemove.mockResolvedValue(saborMock);

    expect(await service.remove(1)).toEqual(saborMock);
    expect(repositoryMock.softRemove).toHaveBeenCalledWith(saborMock);
  });
});
