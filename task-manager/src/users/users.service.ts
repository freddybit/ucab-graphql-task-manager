import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserInput } from './dto/create-user.input';
import { UpdateUserInput } from './dto/update-user.input';
import { User } from './entities/user.entity';
import { UsersRepository } from './users.repository';

@Injectable()
export class UsersService {
  private readonly userRepository: UsersRepository;

  constructor(userRepository: UsersRepository) {
    this.userRepository = userRepository;
  }

  /**
   * @description Verifica si la longitud de una cadena de texto es menor o igual a un máximo permitido.
   * @private
   * @param {string} text - El texto a evaluar.
   * @param {number} maxLenght - La longitud máxima permitida.
   * @returns {boolean} `true` si la longitud del texto es válida, `false` en caso contrario.
   */
  private checkLenghtOfString(text: string, maxLenght: number): boolean {
    return text.length <= maxLenght;
  }

  /**
   * @description Verifica si un usuario existe por su correo electrónico.
   * @param {string} email - El correo electrónico del usuario.
   * @returns {boolean} True si el usuario existe, false en caso contrario.
   */
  existUserByEmail(email: string): boolean {
    return this.userRepository.existUserByEmail(email);
  }

  /**
   * @description Verifica si un usuario existe por su ID.
   * @param {number} id - El ID del usuario.
   * @returns {boolean} True si el usuario existe, false en caso contrario.
   */
  existUserById(id: number): boolean {
    return this.userRepository.existUserById(id);
  }

  /**
   * @description Crea un nuevo usuario.
   * @param {CreateUserInput} input - Los datos para crear el usuario.
   * @returns {User} El usuario creado.
   */
  createUser(input: CreateUserInput): User {
    if (this.existUserByEmail(input.email))
      throw new BadRequestException(
        'AVISO: Ya existe un usuario con ese correo electrónico.',
      );

    if (!this.checkLenghtOfString(input.name, 100))
      throw new BadRequestException(
        'AVISO: El nombre no puede exceder los 100 caracteres.',
      );

    if (!this.checkLenghtOfString(input.lastName, 100))
      throw new BadRequestException(
        'AVISO: El apellido no puede exceder los 100 caracteres.',
      );

    const newUser = this.userRepository.createUser(input);
    return newUser;
  }

  /**
   * @description Obtiene todos los usuarios.
   * @returns {User[]} La lista de usuarios.
   */
  findAllUsers(): User[] {
    return this.userRepository.getAllUsers();
  }

  /**
   * @description Obtiene un usuario por su ID.
   * @param {number} id - El ID del usuario.
   * @returns {User} El usuario encontrado.
   */
  findUserById(id: number): User {
    const user = this.userRepository.getUserById(id);
    if (!user)
      throw new NotFoundException(`AVISO: No se encontro un usuario con el ID ${id}`);
    return user;
  }

  /**
   * @description Actualiza un usuario existente.
   * @param {number} id - El ID del usuario a actualizar.
   * @param {UpdateUserInput} input - Los datos para actualizar el usuario.
   * @returns {User} El usuario actualizado.
   */
  updateUser(id: number, input: UpdateUserInput): User {
    if (input.name && !this.checkLenghtOfString(input.name, 100))
      throw new BadRequestException('AVISO: El nombre no puede exceder los 100 caracteres.');

    if (input.lastName && !this.checkLenghtOfString(input.lastName, 100))
      throw new BadRequestException('AVISO: El apellido no puede exceder los 100 caracteres.');

    const updatedUser: User | undefined = this.userRepository.updateUser(id, input);

    if (!updatedUser)
      throw new NotFoundException(`ERROR: No se encontro un usuario con el ID ${id}`);

    return updatedUser;
  }

  /**
   * @description Elimina un usuario existente.
   * @param {number} id - El ID del usuario a eliminar.
   * @returns {boolean} True si el usuario fue eliminado, false en caso contrario.
   */
  removeUserById(id: number): boolean {
    return this.userRepository.deleteUser(id);
  }
}
