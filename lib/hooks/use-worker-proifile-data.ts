import { useQuery } from '@tanstack/react-query';
import userService from '../services/userService';

const useWorkerProfileData = (worker: string) => {
  const { data, isLoading, error } = useQuery({
    queryKey: ['worker', worker],
    queryFn: () => userService.getWorkerProfile(worker),
  });

  const {
    data: workHistory,
    isLoading: isWorkHistoryLoading,
    error: workHistoryError,
  } = useQuery({
    queryKey: ['worker', 'work-history'],
    queryFn: () => userService.getWorkerProjectHistory(),
  });

  return {
    workerProfile: data,
    isLoading,
    error,
    workHistory,
    isWorkHistoryLoading,
    workHistoryError,
  };
};

export default useWorkerProfileData;
