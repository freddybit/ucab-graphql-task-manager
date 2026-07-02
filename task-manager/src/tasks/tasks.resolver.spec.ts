import { Test, TestingModule } from '@nestjs/testing';
import { TasksResolver } from './tasks.resolver';
import { TasksService } from './tasks.service';
import { UsersService } from '../users/users.service';
import { ProjectsService } from '../projects/projects.service';
import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { TaskStatus } from './enums/task-status.enum';

describe('TasksResolver', () => {
  let resolver: TasksResolver;
  let tasksService: TasksService;
  let usersService: UsersService;
  let projectsService: ProjectsService;

  const mockTasksService = {
    findAllTasks: jest.fn(),
    findTaskById: jest.fn(),
    createTask: jest.fn(),
    updateTask: jest.fn(),
    removeTaskById: jest.fn(),
  };

  const mockUsersService = { findUserById: jest.fn() };
  const mockProjectsService = { findProjectById: jest.fn() };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksResolver,
        { provide: TasksService, useValue: mockTasksService },
        { provide: UsersService, useValue: mockUsersService },
        { provide: ProjectsService, useValue: mockProjectsService },
      ],
    }).compile();

    resolver = module.get<TasksResolver>(TasksResolver);
    tasksService = module.get<TasksService>(TasksService);
    usersService = module.get<UsersService>(UsersService);
    projectsService = module.get<ProjectsService>(ProjectsService);
    jest.clearAllMocks();
  });

  it('debería estar definido', () => {
    expect(resolver).toBeDefined();
  });

  it('findAll debería llamar a findAllTasks', () => {
    mockTasksService.findAllTasks.mockReturnValue([{ idTask: 1 }]);
    expect(resolver.findAll()).toEqual([{ idTask: 1 }]);
    expect(tasksService.findAllTasks).toHaveBeenCalled();
  });

  it('findOne debería llamar a findTaskById', () => {
    mockTasksService.findTaskById.mockReturnValue({ idTask: 1 });
    expect(resolver.findOne(1)).toEqual({ idTask: 1 });
    expect(tasksService.findTaskById).toHaveBeenCalledWith(1);
  });

  it('createTask debería llamar a createTask del servicio', () => {
    const dto = {
      title: 'Test',
      description: 'Desc',
      tags: [],
      status: TaskStatus.PENDING,
      idUser: 1,
      idProject: 1,
    };
    mockTasksService.createTask.mockReturnValue({ idTask: 1, ...dto });

    expect(resolver.createTask(dto)).toEqual({ idTask: 1, ...dto });
    expect(tasksService.createTask).toHaveBeenCalledWith(dto);
  });

  it('updateTask debería llamar a updateTask del servicio', () => {
    const fixedDate = new Date();
    mockTasksService.updateTask.mockReturnValue({
      idTask: 1,
      title: 'Updated',
    });
    expect(resolver.updateTask(1, {
      title: 'Updated',
      description: '',
      tags: [],
      createdDate: fixedDate,
      status: TaskStatus.BACKLOG,
      idUser: 0,
      idProject: 0
    })).toEqual({
      idTask: 1,
      title: 'Updated',
    });
    expect(tasksService.updateTask).toHaveBeenCalledWith(1, {
      title: 'Updated',
      description: '',
      tags: [],
      createdDate: fixedDate,
      status: TaskStatus.BACKLOG,
      idUser: 0,
      idProject: 0
    });
  });

  it('removeTask debería llamar a removeTaskById', () => {
    mockTasksService.removeTaskById.mockReturnValue(true);
    expect(resolver.removeTask(1)).toBe(true);
  });

  describe('ResolveFields', () => {
    const mockTask: any = { idTask: 1, idUser: 2, idProject: 3 };

    it('user debería resolver el usuario asociado a la tarea', () => {
      mockUsersService.findUserById.mockReturnValue({
        idUser: 2,
        name: 'Juan',
      });
      expect(resolver.user(mockTask)).toEqual({ idUser: 2, name: 'Juan' });
      expect(usersService.findUserById).toHaveBeenCalledWith(2);
    });

    it('project debería resolver el proyecto asociado a la tarea', () => {
      mockProjectsService.findProjectById.mockReturnValue({
        idProject: 3,
        name: 'Proyecto A',
      });
      expect(resolver.project(mockTask)).toEqual({
        idProject: 3,
        name: 'Proyecto A',
      });
      expect(projectsService.findProjectById).toHaveBeenCalledWith(3);
    });
  });
});
