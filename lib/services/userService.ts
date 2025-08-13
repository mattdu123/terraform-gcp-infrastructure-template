import { apiClient } from '@/lib/api/client';
import handleApiError from '@/lib/utils/api-error-handler';

import type { User } from '../types/user';
import { HiredTalentsResponseDto } from '../types/contract';

export interface TotalWorkers {
  workers: WorkerProfile[];
  totalWorkers: number;
}

export interface TotalRequesters {
  requesters: Requester[];
  totalRequesters: number;
}

export interface Worker {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  country: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkerProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  country: string;
  state: string;
  city: string;
  zipCode: string;
  address: string;
  localTime: string;
  timezone: string;
  phoneNumber: string;
  profileImage: string;
  isVerified: boolean;
  isAvailable: boolean;
  talentBadge:
    | 'RIGING_TALENT'
    | 'TOP_RATED'
    | 'TOP_RATED_PLUS'
    | 'EXPERT_VETTED';
  totalEarnings: number;
  totalProjects: number;
  totalHours: number;
  hourlyRate: number;
  skills: string[];
  title: string;
  overview: string;
  createdAt: string;
  updatedAt: string;
}

export interface Requester {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
}
export interface RequesterProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  country: string;
  createdAt: string;
  updatedAt: string;
  companyName?: string;
  companyWebsite?: string;
  companySize?: string;
  paymentIsVerified: boolean;
  paymentMethod?: string;
}

export interface WorkHistory {
  id: string;
  startDate: string;
  endDate: string;
  projectId: string;
  projectName: string;
  requesterId: string;
}

export interface WorkerWorkHistory {
  workerId: string;
  workerName: string;
  totalExperience: number;
  workHistory: WorkHistory[];
}

export const userService = {
  getCurrentUser: async (): Promise<User> => {
    try {
      const response = await apiClient.get<User>('/auth/me');
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  },

  updateUser: async (userId: string, data: Partial<User>): Promise<User> => {
    try {
      const response = await apiClient.patch<User>(`/users/${userId}`, data);
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  },

  getTotalWorkers: async (
    params: { search?: string } = {}
  ): Promise<TotalWorkers> => {
    try {
      const response = await apiClient.get<TotalWorkers>('/users/workers', {
        params,
      });
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  },

  getWorkersNotInvitedByRequester: async (
    searchQuery: string
  ): Promise<TotalWorkers> => {
    try {
      const response = await apiClient.get<TotalWorkers>(
        `/users/workers/not-invited/by-me`,
        {
          params: {
            search: searchQuery,
          },
        }
      );
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  },

  getTotalRequesters: async (): Promise<TotalRequesters> => {
    try {
      const response =
        await apiClient.get<TotalRequesters>('/users/requesters');
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  },

  getWorkerProfile: async (workerId: string): Promise<WorkerProfile> => {
    try {
      const response = await apiClient.get<WorkerProfile>(
        `/users/workers/${workerId}`
      );
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  },

  getWorkerProjectHistory: async (): Promise<WorkerWorkHistory> => {
    try {
      const response = await apiClient.get<WorkerWorkHistory>(
        `/projects/workers/history/me`
      );
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  },

  getRequesterProfile: async (
    requesterId: string
  ): Promise<RequesterProfile> => {
    try {
      const response = await apiClient.get<RequesterProfile>(
        `/users/requesters/${requesterId}`
      );
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  },

  getHiredTalents: async (
    params: {
      page?: number;
      limit?: number;
      status?: string;
      workerName?: string;
    } = {}
  ): Promise<HiredTalentsResponseDto> => {
    try {
      const response = await apiClient.get<HiredTalentsResponseDto>(
        '/users/hired-history',
        {
          params,
        }
      );
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  },
};

export default userService;
