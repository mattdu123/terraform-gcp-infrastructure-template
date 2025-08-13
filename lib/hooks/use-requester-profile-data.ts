import { useQuery } from '@tanstack/react-query';
import userService from '../services/userService';

const useRequesterProfileData = (requester: string) => {
  const { data, isLoading, error } = useQuery({
    queryKey: ['requester', requester],
    queryFn: () => userService.getRequesterProfile(requester),
  });

  return { requesterProfile: data, isLoading, error };
};

export default useRequesterProfileData;
