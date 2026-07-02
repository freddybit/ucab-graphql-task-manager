import { Test, TestingModule } from '@nestjs/testing';
import { TasksService } from './tasks.service';
import { TasksRepository } from './tasks.repository';
import { UsersService } from '../users/users.service';
import { ProjectsService } from '../projects/projects.service';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { TaskStatus } from './enums/task-status.enum';

describe('TasksService', () => {
  let service: TasksService;

  const mockTasksRepository = {
    existTaskById: jest.fn(),
    createTask: jest.fn(),
    getAllTasks: jest.fn(),
    getTaskById: jest.fn(),
    updateTask: jest.fn(),
    deleteTask: jest.fn(),
  };

  const mockUsersService = { existUserById: jest.fn() };
  const mockProjectsService = { existProjectById: jest.fn() };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        { provide: TasksRepository, useValue: mockTasksRepository },
        { provide: UsersService, useValue: mockUsersService },
        { provide: ProjectsService, useValue: mockProjectsService },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
    jest.clearAllMocks();
  });

  it('debería estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('createTask', () => {
    const validDto = {
      title: 'Valid Task',
      description: 'Valid Desc',
      tags: [],
      status: TaskStatus.PENDING,
      idUser: 1,
      idProject: 1,
    };

    it('debería crear la tarea exitosamente', () => {
      mockUsersService.existUserById.mockReturnValue(true);
      mockProjectsService.existProjectById.mockReturnValue(true);
      mockTasksRepository.createTask.mockReturnValue({
        idTask: 1,
        ...validDto,
      });

      const result = service.createTask(validDto);
      expect(result).toBeDefined();
      expect(mockTasksRepository.createTask).toHaveBeenCalledWith(validDto);
    });

    it('debería lanzar BadRequestException si el usuario no existe', () => {
      mockUsersService.existUserById.mockReturnValue(false);
      expect(() => service.createTask(validDto)).toThrow(BadRequestException);
    });

    it('debería lanzar BadRequestException si el proyecto no existe', () => {
      mockUsersService.existUserById.mockReturnValue(true);
      mockProjectsService.existProjectById.mockReturnValue(false);
      expect(() => service.createTask(validDto)).toThrow(BadRequestException);
    });

    it('debería lanzar BadRequestException si el título excede 150 caracteres', () => {
      mockUsersService.existUserById.mockReturnValue(true);
      mockProjectsService.existProjectById.mockReturnValue(true);
      const invalidDto = { ...validDto, title: 'a'.repeat(151) };

      expect(() => service.createTask(invalidDto)).toThrow(BadRequestException);
    });
  });

  describe('findTaskById', () => {
    it('debería retornar la tarea si existe', () => {
      mockTasksRepository.existTaskById.mockReturnValue(true);
      mockTasksRepository.getTaskById.mockReturnValue({
        idTask: 1,
        title: 'Test',
      });
      expect(service.findTaskById(1).title).toBe('Test');
    });

    it('debería lanzar NotFoundException si no existe', () => {
      mockTasksRepository.existTaskById.mockReturnValue(false);
      expect(() => service.findTaskById(99)).toThrow(NotFoundException);
    });
  });

  describe('updateTask', () => {
    it('debería actualizar exitosamente', () => {
      mockTasksRepository.updateTask.mockReturnValue({
        idTask: 1,
        title: 'Update',
      });
      expect(service.updateTask(1, {
        title: 'Update',
        description: '',
        tags: [],
        createdDate: new Date(),
        status: TaskStatus.BACKLOG,
        idUser: 0,
        idProject: 0
      })).toBeDefined();
    });

    it('debería lanzar NotFoundException si se pasa idProject y no existe', () => {
      mockProjectsService.existProjectById.mockReturnValue(false);
      expect(() => service.updateTask(1, {
        idProject: 99,
        title: '',
        description: '',
        tags: [],
        createdDate: new Date(),
        status: TaskStatus.BACKLOG,
        idUser: 0
      })).toThrow(
        NotFoundException,
      );
    });
  });

  describe('removeTaskById', () => {
    it('debería eliminar si existe', () => {
      mockTasksRepository.existTaskById.mockReturnValue(true);
      mockTasksRepository.deleteTask.mockReturnValue(true);
      expect(service.removeTaskById(1)).toBe(true);
    });

    it('debería lanzar NotFoundException si no existe', () => {
      mockTasksRepository.existTaskById.mockReturnValue(false);
      expect(() => service.removeTaskById(99)).toThrow(NotFoundException);
    });
  });
});
