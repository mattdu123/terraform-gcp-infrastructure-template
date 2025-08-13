import { cookies } from 'next/headers';

import { Toaster } from '@/components/ui/shadcn/sooner';
import { cn } from '@/lib/utils/cn';

import { RootProviders } from '@/components/common/root-provider';
import { heading, sans } from '@/lib/utils/font';
import { createI18nServerInstance } from '@/lib/i18n/i18n.server';
import { generateRootMetadata } from '@/lib/utils/root-metdata';

import '../styles/globals.css';

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { language } = await createI18nServerInstance();
  const theme = await getTheme();
  const className = await getClassName(theme);

  return (
    <html lang={language} className={className}>
      <body>
        <RootProviders theme={theme} lang={language}>
          {children}
        </RootProviders>

        <Toaster richColors={true} theme={theme} position="top-center" />
      </body>
    </html>
  );
}

async function getClassName(theme?: string) {
  const dark = theme === 'dark';
  const light = !dark;

  const font = [sans.variable, heading.variable].reduce<string[]>(
    (acc, curr) => {
      if (acc.includes(curr)) return acc;

      return [...acc, curr];
    },
    []
  );

  return cn('min-h-screen bg-background antialiased', ...font, {
    dark,
    light,
  });
}

async function getTheme() {
  return (await cookies()).get('theme')?.value as 'light' | 'dark' | 'system';
}

export const generateMetadata = generateRootMetadata;
