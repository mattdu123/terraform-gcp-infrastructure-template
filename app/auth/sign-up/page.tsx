import Link from 'next/link';
import { SignUpMethodsContainer } from '@/components/auth/sign-up-method-container';
import { Button } from '@/components/ui/shadcn/button';
import { Heading } from '@/components/ui/shadcn/heading';
import { Trans } from '@/components/ui/bcm/trans';

import authConfig from '@/config/auth.config';
import pathsConfig from '@/config/path.config';
import { createI18nServerInstance } from '@/lib/i18n/i18n.server';
import { withI18n } from '@/lib/i18n/with-i18n';

export const generateMetadata = async () => {
  const i18n = await createI18nServerInstance();

  return {
    title: i18n.t('auth:signUp'),
  };
};

interface Props {
  searchParams: Promise<{
    invite_token?: string;
    role?: 'WORKER' | 'REQUESTER';
  }>;
}

const paths = {
  callback: pathsConfig.auth.callback,
  appHome: pathsConfig.auth.callback, // Use callback for role-based redirection
};

async function SignUpPage({ searchParams }: Props) {
  const params = await searchParams;
  const inviteToken = params.invite_token;

  const signInPath =
    pathsConfig.auth.signIn +
    (inviteToken ? `?invite_token=${inviteToken}` : '');

  return (
    <>
      <Heading level={5} className={'tracking-tight'}>
        <Trans i18nKey={'auth:signUpHeading'} />
      </Heading>

      <SignUpMethodsContainer
        providers={authConfig.providers}
        displayTermsCheckbox={authConfig.displayTermsCheckbox}
        inviteToken={inviteToken}
        paths={paths}
      />

      <div className={'justify-centers flex'}>
        <Button asChild variant={'link'} size={'sm'}>
          <Link href={signInPath}>
            <Trans i18nKey={'auth:alreadyHaveAnAccount'} />
          </Link>
        </Button>
      </div>
    </>
  );
}

export default withI18n(SignUpPage);
