import axios from 'axios';
import { apiClient } from '../api/client';
import {
  FixedPriceFormData,
  HourlyFormData,
} from '@/app/job/[id]/apply/_components/apply-container';
import { WorkerProposalsOffers } from '../types/proposals-offers.types';

export interface CreateProject {
  title: string;
  description: string;
  requiredSkills: string[];
  scope: 'SMALL' | 'MEDIUM' | 'LARGE';
  level: 'Entry' | 'Intermediate' | 'Expert';
  budgetType: 'HOURLY' | 'FIXED';
  hourlyFrom?: number;
  hourlyTo?: number;
  budget?: number;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  requiredSkills: string[];
  scope: 'SMALL' | 'MEDIUM' | 'LARGE';
  level: 'Entry' | 'Intermediate' | 'Expert';
  budgetType: 'HOURLY' | 'FIXED';
  hourlyFrom?: number;
  hourlyTo?: number;
  budget?: number;
  estimatedHours?: number;
  deadline: string;
  status: 'DRAFT' | 'OPEN' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  requesterId: string;
  requester?: {
    id: string;
    companyName?: string;
    companySize?: number;
    paymentIsVerified: boolean;
    user?: {
      id: string;
      name: string;
      email: string;
    };
  };
  isApplied: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ApplyProject {
  proposal: string;
  proposedHourlyRate?: number;
  proposedBudget?: number;
  proposedHours?: number;
}

export interface ViewProposal {
  firstName: string;
  lastName: string;
  country: string;
  title: string;
  completedJobs: number;
  totalHours: number;
  skills: string[];
  hourlyRate: number;
  proposal: string;
  userId: string;
  projectId: string;
  projectName?: string;
}

const handleApiError = (error: unknown): never => {
  console.error('API Error:', error);
  if (axios.isAxiosError(error)) {
    console.error('Axios Error:', error.response?.data || error.message);
  }
  throw error;
};

function isFixedPriceFormData(
  data: HourlyFormData | FixedPriceFormData
): data is FixedPriceFormData {
  return (data as FixedPriceFormData).budget !== undefined;
}

export const projectService = {
  createProject: async (data: CreateProject): Promise<CreateProject> => {
    try {
      const response = await apiClient.post('/projects/create', data);
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  },
  getProjects: async (searchQuery: string): Promise<Project[]> => {
    try {
      const response = await apiClient.get<Project[]>(
        `/projects?search=${searchQuery}`
      );
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  },
  getProjectById: async (
    requesterUserID: string,
    searchQuery: string
  ): Promise<Project[]> => {
    try {
      const response = await apiClient.get<Project[]>(
        `/projects/by-requester/${requesterUserID}?search=${searchQuery}`
      );
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  },
  applyForProject: async (
    projectId: string,
    data: HourlyFormData | FixedPriceFormData
  ) => {
    const requestBody: ApplyProject = {
      proposal: data.coverLetter,
    };

    if (isFixedPriceFormData(data)) {
      requestBody.proposedBudget = Number(data.budget);
    } else {
      requestBody.proposedHourlyRate = Number(data.hourlyRate);
    }

    const response = await apiClient.post(
      `/projects/${projectId}/apply`,
      requestBody
    );
    return response.data;
  },

  getProjectByProjectId: async (projectId: string) => {
    const response = await apiClient.get<Project>(`/projects/${projectId}`);
    return response.data;
  },

  inviteWorkerToProject: async (
    projectId: string,
    workerUserId: string,
    message: string
  ) => {
    const response = await apiClient.post(`/projects/${projectId}/invite`, {
      workerUserId,
      message,
    });
    return response.data;
  },

  getProposals: async (projectId: string) => {
    const response = await apiClient.get<ViewProposal[]>(
      `/projects/${projectId}/view-proposals`
    );
    return response.data;
  },

  checkWorkerApplicationStatus: async (
    projectId: string,
    workerUserId: string
  ) => {
    try {
      const response = await apiClient.get(
        `/projects/${projectId}/worker/${workerUserId}/application-status`
      );
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  },

  getWorkerProposalsAndOffers: async (): Promise<WorkerProposalsOffers> => {
    try {
      const response = await apiClient.get<WorkerProposalsOffers>(
        '/projects/worker/proposals-and-offers'
      );
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  },
};
