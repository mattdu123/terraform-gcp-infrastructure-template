import type { FileItem, Pagination } from '@lib/services/filesService';
import filesService from '@lib/services/filesService';
import { useState } from 'react';
import { fileService } from '@lib/services/filesService';

const useFiles = () => {
  const [isUploading, setIsUploading] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [files, setFiles] = useState<FileItem[]>([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [pagination, setPagination] = useState<Pagination>({
    currentPage: 1,
    itemsPerPage: 10,
    totalItems: 0,
    totalPages: 1,
  });

  // Upload Single File
  const uploadSingleFile = async (file: File) => {
    try {
      setIsUploading(true);
      setUploadProgress(0);

      const response = await filesService.uploadOne(file, (uploadProgress) =>
        setUploadProgress(uploadProgress)
      );

      if (response.success) {
        return response;
      }

      return { success: false, file: null };
    } catch (err) {
      console.error(
        err instanceof Error ? err.message : 'An unknown error occurred'
      );
    } finally {
      setIsUploading(false);
    }
  };

  // Upload Multiple Files
  const uploadMultipleFiles = async (files: FileList) => {
    try {
      setIsUploading(true);
      setUploadProgress(0);

      const response = await fileService.uploadMany(files, (uploadProgress) =>
        setUploadProgress(uploadProgress)
      );
      if (response.success) {
        return response;
      }

      return { success: false, files: [], invalidFiles: [] };
    } catch (err) {
      console.error(
        err instanceof Error ? err.message : 'An unknown error occurred'
      );
    } finally {
      setIsUploading(false);
    }
  };

  // Fetch Files
  const fetchFiles = async (
    page = 1,
    limit = 10,
    sortBy = 'createdAt',
    sortOrder = 'asc'
  ) => {
    try {
      setIsFetching(true);

      const response = await fileService.getFiles(
        page,
        limit,
        sortBy,
        sortOrder
      );

      setFiles(response.files);
      setPagination(response.pagination);
    } catch (err) {
      console.error(
        err instanceof Error ? err.message : 'An unknown error occurred'
      );
      throw err;
    } finally {
      setIsFetching(false);
    }
  };

  return {
    isUploading,
    isFetching,
    files,
    pagination,
    uploadProgress,
    uploadSingleFile,
    uploadMultipleFiles,
    fetchFiles,
  };
};

export default useFiles;
