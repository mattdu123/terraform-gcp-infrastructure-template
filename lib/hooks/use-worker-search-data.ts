import { useState } from 'react';
import userService, { WorkerProfile } from '../services/userService';

const useWorkerSearchData = () => {
  const [isWorkerFetching, setIsWorkerFetching] = useState(false);
  const [workers, setWorkers] = useState<WorkerProfile[]>([]);

  const fetchWorkers = async (searchQuery: string) => {
    setIsWorkerFetching(true);
    try {
      const response = await userService.getTotalWorkers({
        search: searchQuery,
      });
      setWorkers(response.workers);
    } catch (error) {
      console.error('Error fetching workers:', error);
    } finally {
      setIsWorkerFetching(false);
    }
  };

  return { isWorkerFetching, workers, fetchWorkers };
};

export default useWorkerSearchData;
