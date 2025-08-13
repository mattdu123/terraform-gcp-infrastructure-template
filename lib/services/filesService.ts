import axios from 'axios';
import { apiClient } from '@lib/api/client';
import type { AxiosProgressEvent } from 'axios';

// Types
export interface FileItem {
  id: number;
  filename: string;
  originalName: string;
  mimeType: string;
  path: string;
  size: number;
  source: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: number;
    name: string;
    email: string;
  };
}

export interface InvalidFile {
  name: string;
  reason: string;
}

export interface FileResponse {
  success: boolean;
  file: FileItem;
}

export interface MultipleFileResponse {
  success: boolean;
  files: FileItem[];
  invalidFiles: InvalidFile[];
}

export interface Pagination {
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
  totalPages: number;
}

export interface GetFilesResponse {
  files: FileItem[];
  pagination: Pagination;
}

const handleApiError = (error: unknown): never => {
  if (axios.isAxiosError(error)) {
    throw new Error(error.response?.data?.message || error.message);
  }
  throw error instanceof Error ? error : new Error('An unknown error occurred');
};

export const fileService = {
  /**
   * Upload a single file
   * @param file - The file to upload
   * @param onProgress - Optional callback for upload progress
   */
  uploadOne: async (
    file: File,
    onProgress?: (progress: number) => void
  ): Promise<FileResponse> => {
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await apiClient.post<FileResponse>(
        '/files/upload-one',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          onUploadProgress: (progressEvent: AxiosProgressEvent) => {
            if (onProgress && progressEvent.total) {
              const progress =
                (progressEvent.loaded / progressEvent.total) * 100;
              onProgress(progress);
            }
          },
        }
      );

      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  },

  /**
   * Upload multiple files
   * @param files - The files to upload
   * @param onProgress - Optional callback for upload progress
   */
  uploadMany: async (
    files: FileList,
    onProgress?: (progress: number) => void
  ): Promise<MultipleFileResponse> => {
    const formData = new FormData();
    Array.from(files).forEach((file) => {
      formData.append('files', file);
    });

    try {
      const response = await apiClient.post<MultipleFileResponse>(
        '/files/upload-many',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          onUploadProgress: (progressEvent: AxiosProgressEvent) => {
            if (onProgress && progressEvent.total) {
              const progress =
                (progressEvent.loaded / progressEvent.total) * 100;
              onProgress(progress);
            }
          },
        }
      );

      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  },

  /**
   * Get files with pagination and sorting
   * @param page - Page number
   * @param limit - Items per page
   * @param sortBy - Field to sort by
   * @param sortOrder - Sort direction (asc/desc)
   */
  getFiles: async (
    page: number = 1,
    limit: number = 10,
    sortBy: string = 'createdAt',
    sortOrder: string = 'asc'
  ): Promise<GetFilesResponse> => {
    try {
      const response = await apiClient.get<GetFilesResponse>(
        `/files?page=${page}&limit=${limit}&sortBy=${sortBy}&sortOrder=${sortOrder}`
      );

      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  },
};

export default fileService;
