import { Test, TestingModule } from '@nestjs/testing';
import { ProjectsResolver } from './projects.resolver';
import { ProjectsService } from './projects.service';
import { describe, it, expect, beforeEach, jest } from '@jest/globals';

describe('ProjectsResolver', () => {
  let resolver: ProjectsResolver;
  let service: ProjectsService;

  const mockProjectsService = {
    findAllProjects: jest.fn(),
    findProjectById: jest.fn(),
    createProject: jest.fn(),
    updateProject: jest.fn(),
    removeProjectById: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProjectsResolver,
        {
          provide: ProjectsService,
          useValue: mockProjectsService,
        },
      ],
    }).compile();

    resolver = module.get<ProjectsResolver>(ProjectsResolver);
    service = module.get<ProjectsService>(ProjectsService);
    jest.clearAllMocks();
  });

  it('debería estar definido', () => {
    expect(resolver).toBeDefined();
  });

  it('findAllProjects debería llamar a findAllProjects del servicio', () => {
    const expectedProjects = [{ idProject: 1, projectName: 'Proyecto X' }];
    mockProjectsService.findAllProjects.mockReturnValue(expectedProjects);

    expect(resolver.findAllProjects()).toEqual(expectedProjects);
    expect(service.findAllProjects).toHaveBeenCalled();
  });

  it('findProjectById debería llamar a findProjectById del servicio', () => {
    const expectedProject = { idProject: 1, projectName: 'Proyecto X' };
    mockProjectsService.findProjectById.mockReturnValue(expectedProject);

    expect(resolver.findProjectById(1)).toEqual(expectedProject);
    expect(service.findProjectById).toHaveBeenCalledWith(1);
  });

  it('createProject debería llamar a createProject del servicio', () => {
    const dto = { projectName: 'Proyecto Y', projectDescription: 'Desc' };
    const expectedProject = { idProject: 2, ...dto };
    mockProjectsService.createProject.mockReturnValue(expectedProject);

    expect(resolver.createProject(dto)).toEqual(expectedProject);
    expect(service.createProject).toHaveBeenCalledWith(dto);
  });

  it('updateProject debería llamar a updateProject del servicio', () => {
    const dto = { projectName: 'Proyecto Z' };
    const expectedProject = {
      idProject: 1,
      projectName: 'Proyecto Z',
      projectDescription: 'Desc',
    };
    mockProjectsService.updateProject.mockReturnValue(expectedProject);

    expect(resolver.updateProject(1, dto)).toEqual(expectedProject);
    expect(service.updateProject).toHaveBeenCalledWith(1, dto);
  });

  it('removeProject debería llamar a removeProjectById del servicio', () => {
    mockProjectsService.removeProjectById.mockReturnValue(true);

    expect(resolver.removeProject(1)).toBe(true);
    expect(service.removeProjectById).toHaveBeenCalledWith(1);
  });
});
