import { withI18n } from '@/lib/i18n/with-i18n';
import {
  Page,
  PageLayoutStyle,
  PageMobileNavigation,
  PageNavigation,
} from '@/components/ui/bcm/page';
import { MessagesSocketWrapper } from './_components/messages-socket-wrapper';
import { If } from '@/components/ui/bcm/if';
import { personalAccountNavigationConfig } from '@/config/worker-account-navigation.config';
import { HomeMobileNavigation } from '../worker/(user)/_components/home-mobile-navigation';
import { TensoractIcon } from '@/components/common/icons';
import { HomeSidebar } from '../worker/(user)/_components/home-sidebar';
import { HomeMenuNavigation } from '../worker/(user)/_components/home-menu-navigation';
import { requireUserInServerComponent } from '@/lib/services/require-user-in-server-component';
import { cookies } from 'next/headers';

async function MessagesLayout({ children }: React.PropsWithChildren) {
  const user = await requireUserInServerComponent();
  const style = await getLayoutStyle();
  const workspace = {
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      country: user.country,
      firstName: user.firstName,
      lastName: user.lastName,
      identityVerificationStatus: user.identityVerificationStatus,
      inquiryId: user.inquiryId,
      pictureUrl: user.pictureUrl,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    },
  };

  return (
    <Page style={style}>
      <PageNavigation>
        <If condition={style === 'header'}>
          <HomeMenuNavigation workspace={workspace} />
        </If>
        <If condition={style === 'sidebar'}>
          <HomeSidebar workspace={workspace} />
        </If>
      </PageNavigation>

      <PageMobileNavigation className={'flex items-center justify-between'}>
        <TensoractIcon />

        <HomeMobileNavigation />
      </PageMobileNavigation>
      <MessagesSocketWrapper>{children}</MessagesSocketWrapper>
    </Page>
  );
}

export default withI18n(MessagesLayout);

async function getLayoutStyle() {
  try {
    const cookieStore = await cookies();
    const layoutStyleCookie = cookieStore.get('layout-style')?.value;

    return (
      (layoutStyleCookie as PageLayoutStyle) ??
      personalAccountNavigationConfig.style ??
      'sidebar'
    );
  } catch (error) {
    console.warn('Error getting layout style, using default:', error);
    return personalAccountNavigationConfig.style ?? 'sidebar';
  }
}
