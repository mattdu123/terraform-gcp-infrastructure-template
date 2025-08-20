import { useState } from 'react';
import { CreateProject, Project } from '../services/project-service';
import { projectService } from '../services/project-service';
import {
  FixedPriceFormData,
  HourlyFormData,
} from '@/app/job/[id]/apply/_components/apply-container';
import userService from '../services/userService';
import { TotalWorkers } from '../services/userService';

const useProjects = () => {
  const [isFetching, setIsFetching] = useState(false);
  const [isWorkerFetching, setIsWorkerFetching] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectsByRequesterId, setProjectsByRequesterId] = useState<Project[]>(
    []
  );
  const [projectById, setProjectById] = useState<Project | null>(null);
  const [workersNotInvitedByRequester, setWorkersNotInvitedByRequester] =
    useState<TotalWorkers | null>(null);
  const [createdProject, setCreatedProject] = useState<CreateProject | null>(
    null
  );
  const [isCreatingProject, setIsCreatingProject] = useState(false);

  const createProject = async (data: CreateProject) => {
    setIsCreatingProject(true);
    try {
      const response = await projectService.createProject(data);
      setCreatedProject(response);
      return response;
    } catch (error) {
      console.error(error);
      throw error;
    } finally {
      setIsCreatingProject(false);
    }
  };

  const fetchProjects = async (searchQuery: string) => {
    setIsFetching(true);

    try {
      const response = await projectService.getProjects(searchQuery);
      setProjects(response);
    } catch (error) {
      console.error(error);
    } finally {
      setIsFetching(false);
    }
  };

  const fetchProjectByRequesterUserId = async (
    requesterUserID: string,
    searchQuery: string
  ) => {
    setIsFetching(true);

    try {
      const response = await projectService.getProjectById(
        requesterUserID,
        searchQuery
      );
      setProjectsByRequesterId(response);
    } catch (error) {
      console.error(error);
    } finally {
      setIsFetching(false);
    }
  };

  const applyForProject = async (
    projectId: string,
    data: HourlyFormData | FixedPriceFormData
  ) => {
    const response = await projectService.applyForProject(projectId, data);
    return response;
  };

  const getProjectById = async (projectId: string) => {
    const response = await projectService.getProjectByProjectId(projectId);
    setProjectById(response);
    return response;
  };

  const getWorkersNotInvitedByRequester = async (searchQuery: string) => {
    setIsWorkerFetching(true);
    try {
      const response =
        await userService.getWorkersNotInvitedByRequester(searchQuery);
      setWorkersNotInvitedByRequester(response);
    } catch (error) {
      console.error(error);
    } finally {
      setIsWorkerFetching(false);
    }
  };

  return {
    isFetching,
    projects,
    projectsByRequesterId,
    applyForProject,
    fetchProjects,
    fetchProjectByRequesterUserId,
    getProjectById,
    projectById,
    getWorkersNotInvitedByRequester,
    workersNotInvitedByRequester,
    isWorkerFetching,
    createProject,
    isCreatingProject,
    createdProject,
  };
};

export default useProjects;
