import axios from 'axios';

const handleApiError = (error: unknown): never => {
  if (axios.isAxiosError(error)) {
    throw new Error(error.response?.data?.message || error.message);
  }
  throw error instanceof Error ? error : new Error('An unknown error occurred');
};

export default handleApiError;
