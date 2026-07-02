import { Test, TestingModule } from '@nestjs/testing';
import { TasksRepository } from './tasks.repository';
import { UsersService } from '../users/users.service';
import { ProjectsService } from '../projects/projects.service';
import { NotFoundException } from '@nestjs/common';
import * as fs from 'fs';
import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { TaskStatus } from './enums/task-status.enum';

jest.mock('fs');

describe('TasksRepository', () => {
  let repository: TasksRepository;

  const mockDb = {
    lastId: 1,
    tasks: [
      {
        idTask: 1,
        title: 'Tarea 1',
        description: 'Descripción 1',
        tags: ['bug'],
        status: TaskStatus.PENDING,
        idUser: 1,
        idProject: 1,
        createdDate: new Date().toISOString(),
      },
    ],
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksRepository,
        { provide: UsersService, useValue: {} },
        { provide: ProjectsService, useValue: {} },
      ],
    }).compile();

    repository = module.get<TasksRepository>(TasksRepository);
    jest.clearAllMocks();

    (fs.readFileSync as jest.Mock).mockReturnValue(JSON.stringify(mockDb));
    (fs.existsSync as jest.Mock).mockReturnValue(true);
  });

  it('debería estar definido', () => {
    expect(repository).toBeDefined();
  });

  it('existTaskById debería retornar true si la tarea existe', () => {
    expect(repository.existTaskById(1)).toBe(true);
  });

  it('existTaskById debería retornar false si la tarea no existe', () => {
    expect(repository.existTaskById(99)).toBe(false);
  });

  it('createTask debería crear una nueva tarea y guardarla en el archivo', () => {
    const dto = {
      title: 'Nueva Tarea',
      description: 'Desc',
      tags: [],
      status: TaskStatus.IN_PROGRESS,
      idUser: 1,
      idProject: 1,
    };

    const task = repository.createTask(dto);
    expect(task.idTask).toBe(2);
    expect(task.title).toBe('Nueva Tarea');
    expect(fs.writeFileSync).toHaveBeenCalled();
  });

  it('getAllTasks debería retornar todas las tareas con fechas parseadas', () => {
    const tasks = repository.getAllTasks();
    expect(tasks.length).toBe(1);
    expect(tasks[0].createdDate).toBeInstanceOf(Date);
  });

  it('getTaskById debería retornar una tarea por su ID', () => {
    const task = repository.getTaskById(1);
    expect(task).toBeDefined();
    expect(task?.idTask).toBe(1);
  });

  it('updateTask debería actualizar la tarea y guardar el archivo', () => {
    const updatedTask = repository.updateTask(1, {
        title: 'Modificado',
        description: '',
        tags: [],
        createdDate: new Date(),
        status: TaskStatus.BACKLOG,
        idUser: 0,
        idProject: 0
    });
    expect(updatedTask?.title).toBe('Modificado');
    expect(fs.writeFileSync).toHaveBeenCalled();
  });

  it('updateTask debería lanzar NotFoundException si la tarea no existe', () => {
    expect(() => repository.updateTask(99, {
        title: 'Modificado',
        description: '',
        tags: [],
        createdDate: new Date(),
        status: TaskStatus.BACKLOG,
        idUser: 0,
        idProject: 0
    })).toThrow(
      NotFoundException,
    );
  });

  it('deleteTask debería eliminar y retornar true si la tarea existe', () => {
    const result = repository.deleteTask(1);
    expect(result).toBe(true);
    expect(fs.writeFileSync).toHaveBeenCalled();
  });

  it('deleteTask debería retornar false si la tarea no existe', () => {
    const result = repository.deleteTask(99);
    expect(result).toBe(false);
    expect(fs.writeFileSync).not.toHaveBeenCalled();
  });
});
