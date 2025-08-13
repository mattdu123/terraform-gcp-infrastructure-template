import { useQuery } from '@tanstack/react-query';
import type { User } from '../types/user';
import { userService } from '../services/userService';

export function useUser(props: { user: User | null }) {
  const { user } = props;

  return useQuery<User>({
    queryKey: ['user', user?.id],
    queryFn: async () => {
      try {
        return await userService.getCurrentUser();
      } catch (error) {
        console.error('Error fetching user:', error);
        throw error;
      }
    },
    staleTime: 1000 * 60 * 5, // Consider data fresh for 5 minutes
    retry: 1,
  });
}
