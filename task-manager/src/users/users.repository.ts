import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserInput } from './dto/create-user.input';
import { UpdateUserInput } from './dto/update-user.input';
import { User } from './entities/user.entity';
import { IUsersRepository } from './interfaces/user-repository.interface';
import * as path from 'path';
import { UserFile } from './interfaces/user-file.interface';
import * as fs from 'fs';

@Injectable()
export class UsersRepository implements IUsersRepository {
  private readonly filePath: string = path.join(
    process.cwd(),
    'data',
    'users-data.json',
  );

  constructor() {}

  /**
   * @description Lee el archivo JSON y parsea su contenido.
   * @private
   * @returns {UserFile} El objeto que contiene el último ID y la lista de usuarios.
   */
  private readFile(): UserFile {
    const fileContent = fs.readFileSync(this.filePath, 'utf-8');
    return JSON.parse(fileContent) as UserFile;
  }

  /**
   * @description Guarda el objeto UserFile en el archivo JSON.
   * @private
   * @param {UserFile} data - El objeto que contiene el último ID y la lista de usuarios.
   */
  private saveFile(data: UserFile): void {
    fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2), 'utf-8');
  }

  onModuleInit() {
    const directory = path.dirname(this.filePath);

    if (!fs.existsSync(directory)) {
      fs.mkdirSync(directory, { recursive: true });
    }

    if (!fs.existsSync(this.filePath)) {
      const startStructure: UserFile = { lastId: 0, users: [] };
      this.saveFile(startStructure);
    }
  }

  /**
   * @description Verifica si un usuario existe por su correo electrónico.
   * @param {string} email - El correo electrónico del usuario.
   * @returns {boolean} True si el usuario existe, false en caso contrario.
   */
  existUserByEmail(email: string): boolean {
    const json = this.readFile();
    return json.users.some((user) => user.email === email);
  }

  /**
   * @description Verifica si un usuario existe por su ID.
   * @param {number} id - El ID del usuario.
   * @returns {boolean} True si el usuario existe, false en caso contrario.
   */
  existUserById(id: number): boolean {
    const json = this.readFile();
    return json.users.some((user) => user.idUser === id);
  }

  /**
   * @description Crea un nuevo usuario.
   * @param {CreateUserInput} input - Los datos para crear el usuario.
   * @returns {User} El usuario creado.
   */
  createUser(input: CreateUserInput): User {
    const json = this.readFile();

    const newUser: User = {
      idUser: json.lastId,
      name: input.name,
      lastName: input.lastName,
      email: input.email,
      phone: input.phone,
    };

    json.lastId++;
    json.users.push(newUser);
    this.saveFile(json);

    return newUser;
  }

  /**
   * @description Obtiene todos los usuarios.
   * @returns {User[]} La lista de usuarios.
   */
  getAllUsers(): User[] {
    return this.readFile().users;
  }

  /**
   * @description Obtiene un usuario por su ID.
   * @param {number} id - El ID del usuario.
   * @returns {User | undefined} El usuario encontrado o undefined si no se encuentra.
   */
  getUserById(id: number): User | undefined {
    return this.readFile().users.find((user: User) => user.idUser === id);
  }

  /**
   * @description Actualiza un usuario existente.
   * @param {number} id - El ID del usuario a actualizar.
   * @param {UpdateUserInput} input - Los datos para actualizar el usuario.
   * @returns {User | undefined} El usuario actualizado o undefined si no se encuentra.
   */
  updateUser(id: number, input: UpdateUserInput): User | undefined {
    const json = this.readFile();
    const userIndex = json.users.findIndex((user) => user.idUser == id);

    if (userIndex === -1) {
      throw new NotFoundException('No se encontró un usuario con el ID ' + id);
    }

    const existingUser = json.users[userIndex];
    json.users[userIndex] = {
      ...existingUser,
      ...input,
      idUser: existingUser.idUser,
      phone: input.phone ?? existingUser.phone,
    };

    this.saveFile(json);
    return json.users[userIndex];
  }

  /**
   * @description Elimina un usuario existente.
   * @param {number} id - El ID del usuario a eliminar.
   * @returns {boolean} True si el usuario fue eliminado, false en caso contrario.
   */
  deleteUser(id: number): boolean {
    const json = this.readFile();

    if (!this.existUserById(id)) {
      throw new NotFoundException('No se encontró un usuario con el ID ' + id);
    }

    const userIndex = json.users.findIndex((usr) => usr.idUser === id);
    json.users.splice(userIndex, 1);

    this.saveFile(json);
    return true;
  }
}
