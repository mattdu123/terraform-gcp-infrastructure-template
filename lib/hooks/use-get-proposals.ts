import { useCallback, useState } from 'react';
import { projectService, ViewProposal } from '../services/project-service';

const useGetProposals = (id: string) => {
  const [proposals, setProposals] = useState<ViewProposal[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchProposals = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await projectService.getProposals(id);
      setProposals(response);
      console.log(response);
    } catch (error) {
      console.error('Error fetching proposals:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { proposals, isLoading, fetchProposals };
};

export default useGetProposals;
