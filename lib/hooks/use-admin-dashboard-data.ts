import { useState, useCallback } from 'react';
import {
  TotalRequesters,
  TotalWorkers,
  userService,
} from '../services/userService';

const useAdminDashboardData = () => {
  const [totalWorkers, setTotalWorkers] = useState<TotalWorkers>({
    workers: [],
    totalWorkers: 0,
  });
  const [totalRequesters, setTotalRequesters] = useState<TotalRequesters>({
    requesters: [],
    totalRequesters: 0,
  });
  const [isFetching, setIsFetching] = useState(false);

  const fetchAllData = useCallback(async () => {
    setIsFetching(true);
    try {
      const workers = await userService.getTotalWorkers();
      const requesters = await userService.getTotalRequesters();
      setTotalWorkers(workers);
      setTotalRequesters(requesters);
    } catch (error) {
      console.error('Error fetching admin dashboard data:', error);
    } finally {
      setIsFetching(false);
    }
  }, []);

  return {
    totalWorkers,
    totalRequesters,
    isFetching,
    fetchAllData,
  };
};

export default useAdminDashboardData;
