import { Test, TestingModule } from '@nestjs/testing';
import { UsersRepository } from './users.repository';
import { NotFoundException } from '@nestjs/common';
import * as fs from 'fs';
import { describe, it, expect, beforeEach, jest } from '@jest/globals';

jest.mock('fs');

describe('UsersRepository', () => {
  let repository: UsersRepository;

  const mockDb = {
    lastId: 1,
    users: [
      {
        idUser: 0,
        name: 'Juan',
        lastName: 'Perez',
        email: 'juan@test.com',
        phone: '123456789',
      },
    ],
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [UsersRepository],
    }).compile();

    repository = module.get<UsersRepository>(UsersRepository);

    // Limpiamos los mocks antes de cada test
    jest.clearAllMocks();

    // Simulamos que el archivo JSON siempre devuelve nuestro mockDb
    (fs.readFileSync as jest.Mock).mockReturnValue(JSON.stringify(mockDb));
    (fs.existsSync as jest.Mock).mockReturnValue(true);
  });

  it('debería estar definido', () => {
    expect(repository).toBeDefined();
  });

  it('debería retornar todos los usuarios', () => {
    const users = repository.getAllUsers();
    expect(users.length).toBe(1);
    expect(users[0].name).toBe('Juan');
  });

  it('debería retornar un usuario por ID', () => {
    const user = repository.getUserById(0);
    expect(user).toBeDefined();
    expect(user?.email).toBe('juan@test.com');
  });

  it('debería retornar undefined si el ID no existe', () => {
    const user = repository.getUserById(99);
    expect(user).toBeUndefined();
  });

  it('existUserByEmail debería retornar true si el correo existe', () => {
    expect(repository.existUserByEmail('juan@test.com')).toBe(true);
  });

  it('createUser debería añadir un usuario y llamar a fs.writeFileSync', () => {
    const newUserInput = {
      name: 'Ana',
      lastName: 'Gomez',
      email: 'ana@test.com',
      phone: '987654321',
    };
    const createdUser = repository.createUser(newUserInput);

    expect(createdUser.idUser).toBe(1);
    expect(createdUser.name).toBe('Ana');
    expect(fs.writeFileSync).toHaveBeenCalled();
  });

  it('updateUser debería actualizar y llamar a fs.writeFileSync', () => {
    const updatedUser = repository.updateUser(0, {
        name: 'Juanito',
        email: '',
        phone: null
    });
    expect(updatedUser?.name).toBe('Juanito');
    expect(fs.writeFileSync).toHaveBeenCalled();
  });

  it('updateUser debería lanzar NotFoundException si no existe el ID', () => {
    expect(() => repository.updateUser(99, {
        name: 'Fantasma',
        email: '',
        phone: null
    })).toThrow(
      NotFoundException,
    );
  });

  it('deleteUser debería eliminar y llamar a fs.writeFileSync', () => {
    const result = repository.deleteUser(0);
    expect(result).toBe(true);
    expect(fs.writeFileSync).toHaveBeenCalled();
  });

  it('deleteUser debería lanzar NotFoundException si no existe', () => {
    expect(() => repository.deleteUser(99)).toThrow(NotFoundException);
  });
});
