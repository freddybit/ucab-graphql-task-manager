import { Test, TestingModule } from '@nestjs/testing';
import { UsersResolver } from './users.resolver';
import { UsersService } from './users.service';
import { describe, it, expect, beforeEach, jest } from '@jest/globals';

describe('UsersResolver', () => {
  let resolver: UsersResolver;
  let service: UsersService;

  const mockUsersService = {
    findAllUsers: jest.fn(),
    findUserById: jest.fn(),
    createUser: jest.fn(),
    updateUser: jest.fn(),
    removeUserById: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersResolver,
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
      ],
    }).compile();

    resolver = module.get<UsersResolver>(UsersResolver);
    service = module.get<UsersService>(UsersService);
    jest.clearAllMocks();
  });

  it('debería estar definido', () => {
    expect(resolver).toBeDefined();
  });

  it('findAll debería llamar a findAllUsers del servicio', () => {
    const expectedUsers = [{ idUser: 1, name: 'Carlos' }];
    mockUsersService.findAllUsers.mockReturnValue(expectedUsers);

    expect(resolver.findAll()).toEqual(expectedUsers);
    expect(service.findAllUsers).toHaveBeenCalled();
  });

  it('findOne debería llamar a findUserById del servicio', () => {
    const expectedUser = { idUser: 1, name: 'Carlos' };
    mockUsersService.findUserById.mockReturnValue(expectedUser);

    expect(resolver.findOne(1)).toEqual(expectedUser);
    expect(service.findUserById).toHaveBeenCalledWith(1);
  });

  it('createUser debería llamar a createUser del servicio', () => {
    const input = {
      name: 'Carlos',
      lastName: 'Lopez',
      email: 'carlos@test.com',
      phone: '123456789',
    };
    const expectedUser = { idUser: 1, ...input };
    mockUsersService.createUser.mockReturnValue(expectedUser);

    expect(resolver.createUser(input)).toEqual(expectedUser);
    expect(service.createUser).toHaveBeenCalledWith(input);
  });

  it('updateUser debería llamar a updateUser del servicio', () => {
    const input = {
      name: 'Carlitos',
      lastName: 'Lopez',
      email: 'carlitos@test.com',
      phone: '987654321',
    };
    const expectedUser = { idUser: 1, ...input };
    mockUsersService.updateUser.mockReturnValue(expectedUser);

    expect(resolver.updateUser(1, input)).toEqual(expectedUser);
    expect(service.updateUser).toHaveBeenCalledWith(1, input);
  });

  it('removeUser debería llamar a removeUserById del servicio', () => {
    mockUsersService.removeUserById.mockReturnValue(true);

    expect(resolver.removeUser(1)).toBe(true);
    expect(service.removeUserById).toHaveBeenCalledWith(1);
  });
});
