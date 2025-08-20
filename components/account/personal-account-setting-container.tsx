'use client';

import { useTranslation } from 'react-i18next';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/shadcn/card';
import { If } from '@/components/ui/bcm/if';
import { LanguageSelector } from '@/components/ui/bcm/language-selector';
import { LoadingOverlay } from '@/components/ui/bcm/loading-overly';
import { Trans } from '@/components/ui/bcm/trans';

import { usePersonalAccountData } from '@/lib/hooks/use-personal-account-data';
import { AccountDangerZone } from './account-danger-zone';
import { UpdateEmailFormContainer } from './update-email-form-container';
import { MultiFactorAuthFactorsList } from './multi-factor-auth-facots-list';
import { UpdatePasswordFormContainer } from './update-password-form-container';
import { UpdateAccountDetailsFormContainer } from './update-account-details-form-container';
import { UpdateAccountImageContainer } from './update-account-image-container';
import { User } from '@/lib/types/user';
import AccountIdentityVerification from './account-identity-verification';

export function PersonalAccountSettingsContainer(
  props: React.PropsWithChildren<{
    userId: string;

    features: {
      enableAccountDeletion: boolean;
      enablePasswordUpdate: boolean;
    };

    paths: {
      callback: string;
    };
  }>
) {
  const supportsLanguageSelection = useSupportMultiLanguage();
  const user = usePersonalAccountData({ userId: props.userId });

  if (!user.data || user.isPending) {
    return <LoadingOverlay fullPage />;
  }

  return (
    <div className={'flex flex-row'}>
      <div className={'flex w-full flex-col space-y-4 pb-32'}>
        <Card>
          <CardHeader>
            <CardTitle>
              <Trans i18nKey={'common:accountImage'} />
            </CardTitle>

            <CardDescription>
              <Trans i18nKey={'common:accountImageDescription'} />
            </CardDescription>
          </CardHeader>

          <CardContent>
            <UpdateAccountImageContainer
              user={{
                pictureUrl: user.data.picture_url,
                id: user.data.id,
              }}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>
              <Trans i18nKey={'common:name'} />
            </CardTitle>

            <CardDescription>
              <Trans i18nKey={'common:nameDescription'} />
            </CardDescription>
          </CardHeader>

          <CardContent>
            <UpdateAccountDetailsFormContainer user={user.data} />
          </CardContent>
        </Card>

        <If condition={supportsLanguageSelection}>
          <Card>
            <CardHeader>
              <CardTitle>
                <Trans i18nKey={'common:language'} />
              </CardTitle>

              <CardDescription>
                <Trans i18nKey={'common:languageDescription'} />
              </CardDescription>
            </CardHeader>

            <CardContent>
              <LanguageSelector />
            </CardContent>
          </Card>
        </If>

        <Card>
          <CardHeader>
            <CardTitle>
              <Trans i18nKey={'common:updateEmailCardTitle'} />
            </CardTitle>

            <CardDescription>
              <Trans i18nKey={'common:updateEmailCardDescription'} />
            </CardDescription>
          </CardHeader>

          <CardContent>
            <UpdateEmailFormContainer callbackPath={props.paths.callback} />
          </CardContent>
        </Card>

        <If condition={props.features.enablePasswordUpdate}>
          <Card>
            <CardHeader>
              <CardTitle>
                <Trans i18nKey={'common:updatePasswordCardTitle'} />
              </CardTitle>

              <CardDescription>
                <Trans i18nKey={'common:updatePasswordCardDescription'} />
              </CardDescription>
            </CardHeader>

            <CardContent>
              <UpdatePasswordFormContainer
                callbackPath={props.paths.callback}
              />
            </CardContent>
          </Card>
        </If>

        <Card>
          <CardHeader>
            <CardTitle>
              <Trans i18nKey={'common:multiFactorAuth'} />
            </CardTitle>

            <CardDescription>
              <Trans i18nKey={'common:multiFactorAuthDescription'} />
            </CardDescription>
          </CardHeader>

          <CardContent>
            <MultiFactorAuthFactorsList userId={props.userId} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>
              <Trans i18nKey={'common:accountIdentityVerification'} />
            </CardTitle>

            <CardDescription>
              <Trans
                i18nKey={'common:accountIdentityVerificationDescription'}
              />
            </CardDescription>
          </CardHeader>

          <CardContent>
            <AccountIdentityVerification />
          </CardContent>
        </Card>

        <If condition={props.features.enableAccountDeletion}>
          <Card className={'border-destructive'}>
            <CardHeader>
              <CardTitle>
                <Trans i18nKey={'common:dangerZone'} />
              </CardTitle>

              <CardDescription>
                <Trans i18nKey={'common:dangerZoneDescription'} />
              </CardDescription>
            </CardHeader>

            <CardContent>
              <AccountDangerZone user={user.data as unknown as User} />
            </CardContent>
          </Card>
        </If>
      </div>
      <div></div>
    </div>
  );
}

function useSupportMultiLanguage() {
  const { i18n } = useTranslation();
  const langs = (i18n?.options?.supportedLngs as string[]) ?? [];

  const supportedLangs = langs.filter((lang) => lang !== 'cimode');

  return supportedLangs.length > 1;
}
