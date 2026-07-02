import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { UsersRepository } from './users.repository';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { describe, it, expect, beforeEach, jest } from '@jest/globals';

describe('UsersService', () => {
  let service: UsersService;
  let repository: UsersRepository;

  const mockUsersRepository = {
    existUserByEmail: jest.fn(),
    existUserById: jest.fn(),
    createUser: jest.fn(),
    getAllUsers: jest.fn(),
    getUserById: jest.fn(),
    updateUser: jest.fn(),
    deleteUser: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: UsersRepository,
          useValue: mockUsersRepository,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    repository = module.get<UsersRepository>(UsersRepository);
    jest.clearAllMocks();
  });

  it('debería estar definido', () => {
    expect(service).toBeDefined();
  });

describe('createUser', () => {
  it('debería crear un usuario exitosamente', () => {
    const dto = {
      name: 'Pedro',
      lastName: 'Perez',
      email: 'pedro@test.com',
      phone: '123456789',
    };
    const expectedUser = { idUser: 1, ...dto };

    mockUsersRepository.existUserByEmail.mockReturnValue(false);
    mockUsersRepository.createUser.mockReturnValue(expectedUser);

    const result = service.createUser(dto);
    expect(result).toEqual(expectedUser);
    expect(mockUsersRepository.createUser).toHaveBeenCalledWith(dto);
  });

  it('debería lanzar BadRequestException si el correo ya existe', () => {
    const dto = {
      name: 'Pedro',
      lastName: 'Perez',
      email: 'existe@test.com',
      phone: '123456789',
    };
    mockUsersRepository.existUserByEmail.mockReturnValue(true);

    expect(() => service.createUser(dto)).toThrow(BadRequestException);
  });

  it('debería lanzar BadRequestException si el nombre excede 100 caracteres', () => {
    const longName = 'a'.repeat(101);
    const dto = {
      name: longName,
      lastName: 'Perez',
      email: 'test@test.com',
      phone: '123456789',
    };
    mockUsersRepository.existUserByEmail.mockReturnValue(false);

    expect(() => service.createUser(dto)).toThrow(BadRequestException);
  });
});

  describe('findUserById', () => {
    it('debería retornar el usuario si existe', () => {
      const user = { idUser: 1, name: 'Pedro' };
      mockUsersRepository.getUserById.mockReturnValue(user);

      expect(service.findUserById(1)).toEqual(user);
    });

    it('debería lanzar NotFoundException si no existe', () => {
      mockUsersRepository.getUserById.mockReturnValue(undefined);
      expect(() => service.findUserById(99)).toThrow(NotFoundException);
    });
  });

  describe('updateUser', () => {
    it('debería lanzar BadRequestException si se envía un nombre muy largo', () => {
      const longName = 'a'.repeat(101);
      expect(() => service.updateUser(1, {
        name: longName,
        email: '',
        phone: null
      })).toThrow(
        BadRequestException,
      );
    });

    it('debería lanzar NotFoundException si el repositorio retorna undefined al actualizar', () => {
      mockUsersRepository.updateUser.mockReturnValue(undefined);
      expect(() => service.updateUser(99, {
        name: 'Valido',
        email: '',
        phone: null
      })).toThrow(
        NotFoundException,
      );
    });
  });
});
