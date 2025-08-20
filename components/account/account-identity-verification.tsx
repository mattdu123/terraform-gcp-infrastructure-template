'use client';
import React, { useEffect, useState } from 'react';
import { personalAccountService } from '../../lib/services/personalAccountService';
import { Button } from '../ui/shadcn/button';
import { Trans } from '../ui/bcm/trans';
import { apiClient } from '../../lib/api/client';
import { User } from '../../lib/types/user';
import { useRouter } from 'next/navigation';
import { Check } from 'lucide-react';
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from '@/components/ui/shadcn/alert';
import { IdentityVerificationStatus } from '@/lib/enums';

const VERIFICATION_COMPLETE_CALLBACK_URL = `${process.env.NEXT_PUBLIC_SITE_URL}/verify/callback`;

const AccountIdentityVerification: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [identityVerificationStatus, setIdentityVerificationStatus] =
    useState<IdentityVerificationStatus>(IdentityVerificationStatus.PENDING);
  const [inquiryId, setInquiryId] = useState<string | null>(null);
  const router = useRouter();

  const fetchCurrentUserInfo = async () => {
    const userResponse = await apiClient.get<User>('/auth/me');
    const user = userResponse.data;

    if (!user || !user.id) {
      console.log('Invalid user data, redirecting to sign in');
      router.replace('/auth/sign-in');
      return;
    }
    setIdentityVerificationStatus(user.identityVerificationStatus);
    setInquiryId(user.inquiryId);
  };

  useEffect(() => {
    fetchCurrentUserInfo();
  }, []);

  // Refresh verification status when component becomes visible (e.g., after returning from verification)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        fetchCurrentUserInfo();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const startPersonaVerification = async () => {
    setLoading(true);
    try {
      if (
        identityVerificationStatus === IdentityVerificationStatus.PENDING ||
        identityVerificationStatus === IdentityVerificationStatus.EXPIRED
      ) {
        // Step 1: Create a new Persona inquiry
        const response = await personalAccountService.createNewInquiry();

        if (!response) {
          throw new Error('Failed to perform identity verification');
        }

        setInquiryId(response.inquiryId);

        // Step 2: Construct the Persona hosted page URL
        // Use encodeURIComponent for URL parameters, especially for redirect-uri
        const personaHostedUrl = `https://withpersona.com/verify?inquiry-id=${response.inquiryId}&redirect-uri=${encodeURIComponent(VERIFICATION_COMPLETE_CALLBACK_URL)}`;

        // Step 3: Redirect the user to Persona's hosted page
        window.location.href = personaHostedUrl;
      } else if (
        identityVerificationStatus === IdentityVerificationStatus.DECLINED ||
        identityVerificationStatus === IdentityVerificationStatus.FAILED ||
        identityVerificationStatus === IdentityVerificationStatus.CREATED
      ) {
        // Resume the inquiry and resolve issues
        const personaHostedUrl = `https://withpersona.com/verify?inquiry-id=${inquiryId}&redirect-uri=${encodeURIComponent(VERIFICATION_COMPLETE_CALLBACK_URL)}`;
        window.location.href = personaHostedUrl;
      }
    } catch (error) {
      console.error('Error starting Persona verification:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {(identityVerificationStatus === IdentityVerificationStatus.PENDING ||
        identityVerificationStatus === IdentityVerificationStatus.EXPIRED ||
        identityVerificationStatus === IdentityVerificationStatus.DECLINED ||
        identityVerificationStatus === IdentityVerificationStatus.FAILED ||
        identityVerificationStatus === IdentityVerificationStatus.CREATED) && (
        <Button disabled={loading} onClick={startPersonaVerification}>
          {loading ? (
            <Trans i18nKey={'common:pleaseWaitText'} />
          ) : (
            <Trans i18nKey={'common:verifyIdentityButtonText'} />
          )}
        </Button>
      )}

      {identityVerificationStatus === IdentityVerificationStatus.APPROVED && (
        <Alert variant={'success'}>
          <Check className={'h-4'} />

          <AlertTitle>
            <Trans i18nKey={'common:accountIdentitySuccessTitle'} />
          </AlertTitle>

          <AlertDescription>
            <Trans i18nKey={'common:accountIdentitySuccessMessage'} />
          </AlertDescription>
        </Alert>
      )}

      {(identityVerificationStatus ===
        IdentityVerificationStatus.MARKED_FOR_REVIEW ||
        identityVerificationStatus ===
          IdentityVerificationStatus.COMPLETED) && (
        <Alert variant={'info'}>
          <Check className={'h-4'} />

          <AlertTitle>
            <Trans i18nKey={'common:accountIdentityInProgressTitle'} />
          </AlertTitle>

          <AlertDescription>
            <Trans i18nKey={'common:accountIdentityInProgressMessage'} />
          </AlertDescription>
        </Alert>
      )}
    </>
  );
};

export default AccountIdentityVerification;
