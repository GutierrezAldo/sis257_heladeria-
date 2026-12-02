import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { ProductoService } from './producto.service';
import { Producto } from './entities/producto.entity';
import { createRepositoryMock } from '../common/testing/mocks';

describe('ProductoService', () => {
  let service: ProductoService;
  const repositoryMock = createRepositoryMock();

  const productoMock = { id: 1, nombre: 'Helado de Vainilla', precio: 15, stock: 20, estado: 'ACTIVO' };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductoService,
        { provide: getRepositoryToken(Producto), useValue: repositoryMock },
      ],
    }).compile();

    service = module.get<ProductoService>(ProductoService);
  });

  it('debe estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const dto = { nombre: 'Helado de Vainilla', precio: 15, stock: 20 } as any;

    it('debe crear un producto nuevo con estado ACTIVO', async () => {
      repositoryMock.findOneBy.mockResolvedValue(null);
      repositoryMock.create.mockReturnValue(productoMock);
      repositoryMock.save.mockResolvedValue(productoMock);

      const resultado = await service.create(dto);
      expect(resultado).toEqual(productoMock);
      expect(repositoryMock.create).toHaveBeenCalledWith({ ...dto, estado: 'ACTIVO' });
    });

    it('debe lanzar ConflictException si el producto ya existe', async () => {
      repositoryMock.findOneBy.mockResolvedValue(productoMock);
      await expect(service.create(dto)).rejects.toThrow(ConflictException);
      expect(repositoryMock.save).not.toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('debe retornar la lista de productos', async () => {
      repositoryMock.find.mockResolvedValue([productoMock]);
      expect(await service.findAll()).toEqual([productoMock]);
    });
  });

  describe('findOne', () => {
    it('debe retornar un producto por su id', async () => {
      repositoryMock.findOne.mockResolvedValue(productoMock);
      expect(await service.findOne(1)).toEqual(productoMock);
    });

    it('debe lanzar NotFoundException si el producto no existe', async () => {
      repositoryMock.findOne.mockResolvedValue(null);
      await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('debe actualizar un producto', async () => {
      repositoryMock.findOne.mockResolvedValue({ ...productoMock });
      repositoryMock.save.mockImplementation((datos) => Promise.resolve(datos));

      const resultado = await service.update(1, { precio: 18 } as any);
      expect(resultado.precio).toBe(18);
    });

    it('debe lanzar NotFoundException si el producto a actualizar no existe', async () => {
      repositoryMock.findOne.mockResolvedValue(null);
      await expect(service.update(99, { precio: 18 } as any)).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('debe eliminar un producto', async () => {
      repositoryMock.findOne.mockResolvedValue(productoMock);
      repositoryMock.softRemove.mockResolvedValue(productoMock);

      await service.remove(1);
      expect(repositoryMock.softRemove).toHaveBeenCalledWith(productoMock);
    });

    it('debe lanzar NotFoundException si el producto a eliminar no existe', async () => {
      repositoryMock.findOne.mockResolvedValue(null);
      await expect(service.remove(99)).rejects.toThrow(NotFoundException);
    });
  });
});
