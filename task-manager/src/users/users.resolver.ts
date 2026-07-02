import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { UsersService } from './users.service';
import { User } from './entities/user.entity';
import { CreateUserInput } from './dto/create-user.input';
import { UpdateUserInput } from './dto/update-user.input';

@Resolver(() => User)
export class UsersResolver {
  constructor(private readonly usersService: UsersService) {}

  /**
   * @description Consulta GraphQL para obtener la lista de todos los usuarios registrados.
   * @returns {User[]} Un arreglo con todos los usuarios.
   */
  @Query(() => [User], { name: 'users' })
  findAll() {
    return this.usersService.findAllUsers();
  }

  /**
   * @description Consulta GraphQL para obtener un usuario específico por su ID.
   * @param {number} id - El ID del usuario a buscar.
   * @returns {User} El usuario encontrado.
   */
  @Query(() => User, { name: 'user' })
  findOne(@Args('id', { type: () => Int }) id: number) {
    return this.usersService.findUserById(id);
  }

  /**
   * @description Mutación GraphQL para crear un nuevo usuario.
   * @param {CreateUserInput} createUserInput - Los datos del usuario a crear.
   * @returns {User} El usuario creado.
   */
  @Mutation(() => User)
  createUser(@Args('createUserInput') createUserInput: CreateUserInput) {
    return this.usersService.createUser(createUserInput);
  }

  /** 
   * @description Mutación GraphQL para actualizar un usuario existente.
   * @param {number} id - El ID del usuario a actualizar.
   * @param {UpdateUserInput} updateUserInput - Los datos del usuario a actualizar.
   * @returns {User} El usuario actualizado.
   */
  @Mutation(() => User)
  updateUser(
    @Args('id', { type: () => Int }) id: number,
    @Args('updateUserInput') updateUserInput: UpdateUserInput,
  ) {
    return this.usersService.updateUser(id, updateUserInput);
  }

  /**
   * @description Mutación GraphQL para eliminar un usuario existente.
   * @param {number} id - El ID del usuario a eliminar.
   * @returns {boolean} True si el usuario fue eliminado, false en caso contrario.
   */
  @Mutation(() => Boolean)
  removeUser(@Args('id', { type: () => Int }) id: number) {
    return this.usersService.removeUserById(id);
  }
}
