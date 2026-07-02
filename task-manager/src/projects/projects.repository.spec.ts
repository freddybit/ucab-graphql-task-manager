import { Test, TestingModule } from '@nestjs/testing';
import { ProjectsRepository } from './projects.repository';
import { NotFoundException } from '@nestjs/common';
import * as fs from 'fs';
import { describe, it, expect, beforeEach, jest } from '@jest/globals';

jest.mock('fs');

describe('ProjectsRepository', () => {
  let repository: ProjectsRepository;

  const mockDb = {
    lastId: 1,
    projects: [
      {
        idProject: 0,
        projectName: 'Proyecto Alpha',
        projectDescription: 'Descripción del proyecto Alpha',
      },
    ],
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ProjectsRepository],
    }).compile();

    repository = module.get<ProjectsRepository>(ProjectsRepository);

    jest.clearAllMocks();

    (fs.readFileSync as jest.Mock).mockReturnValue(JSON.stringify(mockDb));
    (fs.existsSync as jest.Mock).mockReturnValue(true);
  });

  it('debería estar definido', () => {
    expect(repository).toBeDefined();
  });

  it('existProjectByName debería retornar true si el proyecto existe', () => {
    expect(repository.existProjectByName('Proyecto Alpha')).toBe(true);
  });

  it('existProjectByName debería retornar false si el proyecto no existe', () => {
    expect(repository.existProjectByName('Proyecto Inexistente')).toBe(false);
  });

  it('existProjectById debería retornar true si el ID existe', () => {
    expect(repository.existProjectById(0)).toBe(true);
  });

  it('createProject debería crear un nuevo proyecto y guardarlo en el archivo', () => {
    const dto = {
      projectName: 'Proyecto Beta',
      projectDescription: 'Descripción Beta',
    };

    const project = repository.createProject(dto);

    expect(project.idProject).toBe(1);
    expect(project.projectName).toBe('Proyecto Beta');
    expect(fs.writeFileSync).toHaveBeenCalled();
  });

  it('getAllProjects debería retornar todos los proyectos', () => {
    const projects = repository.getAllProjects();
    expect(projects.length).toBe(1);
    expect(projects[0].projectName).toBe('Proyecto Alpha');
  });

  it('getProjectById debería retornar el proyecto correspondiente al ID', () => {
    const project = repository.getProjectById(0);
    expect(project).toBeDefined();
    expect(project?.projectName).toBe('Proyecto Alpha');
  });

  it('updateProject debería actualizar un proyecto y guardar el archivo', () => {
    const dto = { projectName: 'Proyecto Alpha Modificado' };
    const updatedProject = repository.updateProject(0, dto);

    expect(updatedProject?.projectName).toBe('Proyecto Alpha Modificado');
    expect(fs.writeFileSync).toHaveBeenCalled();
  });

  it('updateProject debería lanzar NotFoundException si no encuentra el proyecto', () => {
    expect(() => repository.updateProject(99, { projectName: 'Test' })).toThrow(
      NotFoundException,
    );
  });

  it('deleteProject debería eliminar el proyecto y retornar true si existe', () => {
    const result = repository.deleteProject(0);
    expect(result).toBe(true);
    expect(fs.writeFileSync).toHaveBeenCalled();
  });

  it('deleteProject debería retornar false si el proyecto no existe', () => {
    const result = repository.deleteProject(99);
    expect(result).toBe(false);
    expect(fs.writeFileSync).not.toHaveBeenCalled();
  });
});
