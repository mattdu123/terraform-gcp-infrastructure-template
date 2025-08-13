import { useState } from 'react';
import { HiredTalentsResponseDto } from '../types/contract';
import userService from '../services/userService';

const useHiredTalents = () => {
  const [hiredTalents, setHiredTalents] =
    useState<HiredTalentsResponseDto | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchHiredTalents = async (params: {
    page?: number;
    limit?: number;
    status?: string;
    workerName?: string;
  }) => {
    setLoading(true);
    try {
      const response = await userService.getHiredTalents(params);
      setHiredTalents(response);
    } catch (error) {
      setError(error as string);
    } finally {
      setLoading(false);
    }
  };

  return { hiredTalents, loading, error, fetchHiredTalents };
};
export default useHiredTalents;
