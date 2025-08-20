// bcm-frontend/lib/api/server-client.ts
import axios, { AxiosInstance } from 'axios';
import { cookies } from 'next/headers';

export async function createServerApiClient(
  token?: string
): Promise<AxiosInstance> {
  const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

  // If no token provided, try to get it from cookies
  let authToken = token;
  if (!authToken) {
    try {
      const cookieStore = await cookies();
      authToken = cookieStore.get('auth_token')?.value;
    } catch (error) {
      // This error occurs when cookies() is called outside of a request context
      // This is expected in some cases (like during build time or static generation)
      if (process.env.NODE_ENV !== 'production') {
        console.log(
          '[createServerApiClient] Could not read cookies (expected in some contexts):',
          error
        );
      }
      // Continue without auth token - the request will be made without authentication
    }
  }

  // Debug logging for the token
  // if (process.env.NODE_ENV !== 'production') {
  //   console.log(
  //     '[createServerApiClient] Auth token from cookie:',
  //     authToken ? 'present' : 'missing'
  //   );
  // }

  const client = axios.create({
    baseURL,
    headers: authToken
      ? {
          Authorization: `Bearer ${authToken}`,
        }
      : {},
  });

  // Debug logging for every request
  // client.interceptors.request.use((config) => {
  //   if (process.env.NODE_ENV !== 'production') {
  //     console.log('[createServerApiClient] Outgoing request:', {
  //       url: config.url,
  //       method: config.method,
  //       hasAuthHeader: !!config.headers.Authorization,
  //     });
  //   }
  //   return config;
  // });

  return client;
}
