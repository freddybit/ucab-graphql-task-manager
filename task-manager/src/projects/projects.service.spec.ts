import { Test, TestingModule } from '@nestjs/testing';
import { ProjectsService } from './projects.service';
import { ProjectsRepository } from './projects.repository';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { describe, it, expect, beforeEach, jest } from '@jest/globals';

describe('ProjectsService', () => {
  let service: ProjectsService;

  const mockProjectsRepository = {
    existProjectByName: jest.fn(),
    existProjectById: jest.fn(),
    createProject: jest.fn(),
    getAllProjects: jest.fn(),
    getProjectById: jest.fn(),
    updateProject: jest.fn(),
    deleteProject: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProjectsService,
        {
          provide: ProjectsRepository,
          useValue: mockProjectsRepository,
        },
      ],
    }).compile();

    service = module.get<ProjectsService>(ProjectsService);
    jest.clearAllMocks();
  });

  it('debería estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('createProject', () => {
    const validDto = {
      projectName: 'Nuevo Proyecto',
      projectDescription: 'Descripción válida',
    };

    it('debería crear el proyecto exitosamente', () => {
      mockProjectsRepository.existProjectByName.mockReturnValue(false);
      mockProjectsRepository.createProject.mockReturnValue({
        idProject: 1,
        ...validDto,
      });

      const result = service.createProject(validDto);
      expect(result).toBeDefined();
      expect(mockProjectsRepository.createProject).toHaveBeenCalledWith(
        validDto,
      );
    });

    it('debería lanzar BadRequestException si el nombre ya existe', () => {
      mockProjectsRepository.existProjectByName.mockReturnValue(true);
      expect(() => service.createProject(validDto)).toThrow(
        BadRequestException,
      );
    });

    it('debería lanzar BadRequestException si el nombre excede 50 caracteres', () => {
      mockProjectsRepository.existProjectByName.mockReturnValue(false);
      const invalidDto = { ...validDto, projectName: 'a'.repeat(51) };

      expect(() => service.createProject(invalidDto)).toThrow(
        BadRequestException,
      );
    });

    it('debería lanzar BadRequestException si la descripción excede 200 caracteres', () => {
      mockProjectsRepository.existProjectByName.mockReturnValue(false);
      const invalidDto = { ...validDto, projectDescription: 'a'.repeat(201) };

      expect(() => service.createProject(invalidDto)).toThrow(
        BadRequestException,
      );
    });
  });

  describe('findProjectById', () => {
    it('debería retornar el proyecto si existe', () => {
      const mockProject = { idProject: 1, projectName: 'Test' };
      mockProjectsRepository.getProjectById.mockReturnValue(mockProject);

      expect(service.findProjectById(1)).toEqual(mockProject);
    });

    it('debería lanzar NotFoundException si no existe', () => {
      mockProjectsRepository.getProjectById.mockReturnValue(undefined);
      expect(() => service.findProjectById(99)).toThrow(NotFoundException);
    });
  });

  describe('updateProject', () => {
    const existingProject = {
      idProject: 1,
      projectName: 'Test',
      projectDescription: 'Desc',
    };

    it('debería actualizar exitosamente', () => {
      mockProjectsRepository.getProjectById.mockReturnValue(existingProject);
      mockProjectsRepository.updateProject.mockReturnValue({
        ...existingProject,
        projectName: 'Updated',
      });

      const result = service.updateProject(1, {
        projectName: 'Updated',
        projectDescription: ''
      });
      expect(result.projectName).toBe('Updated');
    });

    it('debería lanzar BadRequestException si el nuevo nombre excede 50 caracteres', () => {
      const invalidDto = { projectName: 'a'.repeat(51) };
      expect(() => service.updateProject(1, invalidDto)).toThrow(
        BadRequestException,
      );
    });

    it('debería lanzar NotFoundException si el proyecto a actualizar no existe', () => {
      mockProjectsRepository.getProjectById.mockReturnValue(undefined);
      expect(() =>
        service.updateProject(99, {
          projectName: 'Valido',
          projectDescription: ''
        }),
      ).toThrow(NotFoundException);
    });
  });

  describe('removeProjectById', () => {
    it('debería eliminar si el proyecto existe', () => {
      mockProjectsRepository.existProjectById.mockReturnValue(true);
      mockProjectsRepository.deleteProject.mockReturnValue(true);

      expect(service.removeProjectById(1)).toBe(true);
      expect(mockProjectsRepository.deleteProject).toHaveBeenCalledWith(1);
    });

    it('debería lanzar NotFoundException si el proyecto no existe', () => {
      mockProjectsRepository.existProjectById.mockReturnValue(false);
      expect(() => service.removeProjectById(99)).toThrow(NotFoundException);
    });
  });
});
