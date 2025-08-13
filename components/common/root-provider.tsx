'use client';

import { useMemo, useState, useEffect } from 'react';

import dynamic from 'next/dynamic';

import { ThemeProvider } from 'next-themes';

import { I18nProvider } from '@/lib/i18n/components/i18n-provider';
import { AppEventsProvider } from '@/lib/share/events/use-app-events';
import { If } from '@/components/ui/bcm/if';
import { VersionUpdater } from '@/components/ui/bcm/version-updater';

import { AuthProvider } from './auth-provider';
import appConfig from '@/config/app.config';
import authConfig from '@/config/auth.config';
import featuresFlagConfig from '@/config/feature-flags.config';
import { i18nResolver } from '@/lib/i18n/i18n.resolver';
import { getI18nSettings } from '@/lib/i18n/i18n.settings';

import { ReactQueryProvider } from './react-query-provider';
import { CaptchaProvider } from '@/lib/utils/captcha-provider';
import { ChatSocketProvider } from './chat-socket-provider';

const captchaSiteKey = authConfig.captchaTokenSiteKey;

const CaptchaTokenSetter = dynamic(async () => {
  if (!captchaSiteKey) {
    return Promise.resolve(() => null);
  }

  const { CaptchaTokenSetter } = await import(
    '@/lib/utils/captchat-token-setter'
  );

  return {
    default: CaptchaTokenSetter,
  };
});

function ChatSocketWrapper({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    // Get token from localStorage
    const authToken = localStorage.getItem('auth_token');
    console.log(
      'ChatSocketWrapper: Token from localStorage:',
      authToken ? 'present' : 'missing'
    );
    if (authToken) {
      console.log('ChatSocketWrapper: Token length:', authToken.length);
      console.log(
        'ChatSocketWrapper: Token starts with:',
        authToken.substring(0, 20) + '...'
      );
    }
    setToken(authToken);

    // Listen for storage changes (in case token is updated)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'auth_token') {
        console.log('ChatSocketWrapper: Token updated in localStorage');
        setToken(e.newValue);
      }
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  console.log('ChatSocketWrapper: Rendering with token:', !!token);

  return (
    <ChatSocketProvider
      serverUrl={process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:4000'}
      token={token || undefined}
    >
      {children}
    </ChatSocketProvider>
  );
}

export function RootProviders({
  lang,
  theme = appConfig.theme,
  children,
}: React.PropsWithChildren<{
  lang: string;
  theme?: string;
}>) {
  const i18nSettings = useMemo(() => getI18nSettings(lang), [lang]);

  return (
    <AppEventsProvider>
      <ReactQueryProvider>
        <I18nProvider settings={i18nSettings} resolver={i18nResolver}>
          <CaptchaProvider>
            <CaptchaTokenSetter siteKey={captchaSiteKey} />

            <AuthProvider>
              <ChatSocketWrapper>
                <ThemeProvider
                  attribute="class"
                  enableSystem
                  disableTransitionOnChange
                  defaultTheme={theme}
                  enableColorScheme={false}
                >
                  {children}
                </ThemeProvider>
              </ChatSocketWrapper>
            </AuthProvider>
          </CaptchaProvider>

          <If condition={featuresFlagConfig.enableVersionUpdater}>
            <VersionUpdater />
          </If>
        </I18nProvider>
      </ReactQueryProvider>
    </AppEventsProvider>
  );
}
