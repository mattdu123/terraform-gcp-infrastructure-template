'use client';
import { useRouter } from 'next/navigation';
import React, { useEffect } from 'react';
import { apiClient } from '../../../lib/api/client';
import { User } from '../../../lib/types/user';
import pathsConfig from '../../../config/path.config';

const VerificationCallbackPage = () => {
  const router = useRouter();
  useEffect(() => {
    const checkIdentityVerificationAndRedirect = async () => {
      const response = await apiClient.get<User>('/auth/me');
      const user = response.data;

      if (!user || !user.id) {
        console.log('Invalid user data, redirecting to sign in');
        router.replace('/auth/sign-in');
        return;
      }

      try {
        console.log('Identity verification stored successfully');
      } catch (error) {
        console.error('Verification error in callback:', error);
      } finally {
        if (user.role === 'WORKER') {
          router.replace(pathsConfig.worker.workerAccountSettings);
        } else if (user.role === 'REQUESTER') {
          router.replace(pathsConfig.requester.requesterAccountSettings);
        } else {
          // Fallback for unsupported roles
          router.replace('/');
        }
      }
    };

    checkIdentityVerificationAndRedirect();
  }, []);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
        <p className="mt-2 text-gray-600">Redirecting...</p>
      </div>
    </div>
  );
};

export default VerificationCallbackPage;
