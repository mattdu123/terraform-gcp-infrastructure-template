import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner'; // Assuming you're using sonner for toasts

export interface ProjectActionHandlers {
  onViewProposals?: (projectId: string) => void;
  onInviteFreelancers?: (projectId: string) => void;
  onMakePrivate?: (projectId: string) => void;
  onUpgradeFeatured?: (projectId: string) => void;
  onViewJobPosting?: (projectId: string) => void;
  onEditPosting?: (projectId: string) => void;
  onReusePosting?: (projectId: string) => void;
  onRemovePosting?: (projectId: string) => void;
  onDuplicateProject?: (projectId: string) => void;
  onPauseProject?: (projectId: string) => void;
  onReactivateProject?: (projectId: string) => void;
}

export function useProjectActions(
  customHandlers?: ProjectActionHandlers,
  confirmationEnabled = true
) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState<string | null>(null);

  const showConfirmation = (message: string): Promise<boolean> => {
    if (!confirmationEnabled) return Promise.resolve(true);

    return new Promise((resolve) => {
      const confirmed = window.confirm(message);
      resolve(confirmed);
    });
  };

  const handleAction = async (action: string, projectId: string) => {
    try {
      setIsLoading(action);

      switch (action) {
        case 'view_proposals':
          if (customHandlers?.onViewProposals) {
            customHandlers.onViewProposals(projectId);
          } else {
            router.push(`/job/${projectId}/proposals?action=view_proposals`);
          }
          break;

        case 'invite_freelancers':
          if (customHandlers?.onInviteFreelancers) {
            customHandlers.onInviteFreelancers(projectId);
          } else {
            router.push(`/job/${projectId}/details?action=invite_freelancers`);
          }
          break;

        case 'make_private':
          if (customHandlers?.onMakePrivate) {
            customHandlers.onMakePrivate(projectId);
          } else {
            const confirmed = await showConfirmation(
              'Are you sure you want to make this project private? This will hide it from public search results.'
            );
            if (confirmed) {
              // API call to make project private
              toast.success('Project marked as private');
              // Refresh the page or update state
              window.location.reload();
            }
          }
          break;

        case 'upgrade_featured':
          if (customHandlers?.onUpgradeFeatured) {
            customHandlers.onUpgradeFeatured(projectId);
          } else {
            router.push(`/job/${projectId}/upgrade-featured`);
          }
          break;

        case 'view_job_posting':
          if (customHandlers?.onViewJobPosting) {
            customHandlers.onViewJobPosting(projectId);
          } else {
            router.push(`/job/${projectId}/view`);
          }
          break;

        case 'edit_posting':
          if (customHandlers?.onEditPosting) {
            customHandlers.onEditPosting(projectId);
          } else {
            router.push(`/job/${projectId}/edit`);
          }
          break;

        case 'reuse_posting':
          if (customHandlers?.onReusePosting) {
            customHandlers.onReusePosting(projectId);
          } else {
            const confirmed = await showConfirmation(
              'This will create a new project based on this posting. Continue?'
            );
            if (confirmed) {
              router.push(`/job/${projectId}/reuse`);
            }
          }
          break;

        case 'remove_posting':
          if (customHandlers?.onRemovePosting) {
            customHandlers.onRemovePosting(projectId);
          } else {
            const confirmed = await showConfirmation(
              'Are you sure you want to remove this posting? This action cannot be undone.'
            );
            if (confirmed) {
              // API call to remove project
              toast.success('Project removed successfully');
              window.location.reload();
            }
          }
          break;

        case 'duplicate_project':
          if (customHandlers?.onDuplicateProject) {
            customHandlers.onDuplicateProject(projectId);
          } else {
            router.push(`/job/${projectId}/duplicate`);
          }
          break;

        case 'pause_project':
          if (customHandlers?.onPauseProject) {
            customHandlers.onPauseProject(projectId);
          } else {
            const confirmed = await showConfirmation(
              'Are you sure you want to pause this project? You can reactivate it later.'
            );
            if (confirmed) {
              // API call to pause project
              toast.success('Project paused successfully');
              window.location.reload();
            }
          }
          break;

        case 'reactivate_project':
          if (customHandlers?.onReactivateProject) {
            customHandlers.onReactivateProject(projectId);
          } else {
            const confirmed = await showConfirmation(
              'Are you sure you want to reactivate this project?'
            );
            if (confirmed) {
              // API call to reactivate project
              toast.success('Project reactivated successfully');
              window.location.reload();
            }
          }
          break;

        default:
          console.warn(`Unhandled action: ${action}`);
          toast.error('Action not implemented yet');
          break;
      }
    } catch (error) {
      console.error(`Error handling action ${action}:`, error);
      toast.error('An error occurred while performing this action');
    } finally {
      setIsLoading(null);
    }
  };

  return {
    handleAction,
    isLoading,
  };
}
