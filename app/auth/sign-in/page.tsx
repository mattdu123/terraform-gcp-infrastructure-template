import Link from 'next/link';

import { SignInMethodsContainer } from '@/components/auth/sign-in-method-container';
import { Button } from '@/components/ui/shadcn/button';
import { Heading } from '@/components/ui/shadcn/heading';
import { Trans } from '@/components/ui/bcm/trans';

import authConfig from '@/config/auth.config';
import pathsConfig from '@/config/path.config';
import { createI18nServerInstance } from '@/lib/i18n/i18n.server';
import { withI18n } from '@/lib/i18n/with-i18n';

interface SignInPageProps {
  searchParams: Promise<{
    invite_token?: string;
  }>;
}

export const generateMetadata = async () => {
  const i18n = await createI18nServerInstance();

  return {
    title: i18n.t('auth:signIn'),
  };
};

const paths = {
  callback: pathsConfig.auth.callback,
  home: pathsConfig.auth.callback, // Use callback for role-based redirection
};

async function SignInPage({ searchParams }: SignInPageProps) {
  const params = await searchParams;
  const inviteToken = params.invite_token;

  const signUpPath =
    pathsConfig.auth.signUp +
    (inviteToken ? `?invite_token=${inviteToken}` : '');

  return (
    <>
      <Heading level={5} className={'tracking-tight'}>
        <Trans i18nKey={'auth:signInHeading'} />
      </Heading>

      <SignInMethodsContainer
        inviteToken={inviteToken}
        paths={paths}
        providers={authConfig.providers}
      />

      <div className={'flex justify-center'}>
        <Button asChild variant={'link'} size={'sm'}>
          <Link href={signUpPath}>
            <Trans i18nKey={'auth:doNotHaveAccountYet'} />
          </Link>
        </Button>
      </div>
    </>
  );
}

export default withI18n(SignInPage);
