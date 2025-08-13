'use client';

import { useCallback } from 'react';

import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { useApiClient } from '@/lib/hooks/use-api-client';
import { fileService } from '@/lib/services/filesService';
import { ImageUploader } from '@/components/ui/bcm/image-uploader';
import { Trans } from '@/components/ui/bcm/trans';

import { useRevalidatePersonalAccountDataQuery } from '@/lib/hooks/use-personal-account-data';

export function UpdateAccountImageContainer({
  user,
}: {
  user: {
    pictureUrl: string | null;
    id: string;
  };
}) {
  const revalidateUserDataQuery = useRevalidatePersonalAccountDataQuery();

  return (
    <UploadProfileAvatarForm
      pictureUrl={user.pictureUrl ?? null}
      userId={user.id}
      onAvatarUpdated={() => revalidateUserDataQuery(user.id)}
    />
  );
}

function UploadProfileAvatarForm(props: {
  pictureUrl: string | null;
  userId: string;
  onAvatarUpdated: () => void;
}) {
  const apiClient = useApiClient();
  const { t } = useTranslation('common');

  const createToaster = useCallback(
    (promise: () => Promise<unknown>) => {
      return toast.promise(promise, {
        success: t(`updateProfileSuccess`),
        error: t(`updateProfileError`),
        loading: t(`updateProfileLoading`),
      });
    },
    [t]
  );

  const onValueChange = useCallback(
    async (file: File | null) => {
      const removeExistingProfilePhoto = async () => {
        if (props.pictureUrl) {
          try {
            // Call your backend API to delete the existing profile photo
            await apiClient.delete(`/users/${props.userId}/profile-photo`);
          } catch (error) {
            console.error('Error deleting existing profile photo:', error);
            // Continue even if deletion fails
          }
        }
      };

      if (file) {
        const promise = async () => {
          await removeExistingProfilePhoto();

          // Upload the new profile photo using your file service
          const uploadResponse = await fileService.uploadOne(
            file,
            (progress) => {
              console.log(`Upload progress: ${progress}%`);
            }
          );

          // Update the user's profile with the new photo URL
          await apiClient.patch(`/users/${props.userId}/profile`, {
            picture_url: uploadResponse.file.path,
          });

          props.onAvatarUpdated();
        };

        createToaster(promise);
      } else {
        const promise = async () => {
          await removeExistingProfilePhoto();

          // Remove the profile photo from the user's profile
          await apiClient.patch(`/users/${props.userId}/profile`, {
            picture_url: null,
          });

          props.onAvatarUpdated();
        };

        createToaster(promise);
      }
    },
    [apiClient, createToaster, props]
  );

  return (
    <ImageUploader value={props.pictureUrl} onValueChange={onValueChange}>
      <div className={'flex flex-col space-y-1'}>
        <span className={'text-sm'}>
          <Trans i18nKey={'account:profilePictureHeading'} />
        </span>

        <span className={'text-xs'}>
          <Trans i18nKey={'account:profilePictureSubheading'} />
        </span>
      </div>
    </ImageUploader>
  );
}
