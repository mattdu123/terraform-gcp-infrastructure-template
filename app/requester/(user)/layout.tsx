import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { If } from '@/components/ui/bcm/if';
import {
  Page,
  PageLayoutStyle,
  PageMobileNavigation,
  PageNavigation,
} from '@/components/ui/bcm/page';

import { TensoractIcon } from '@/components/common/icons';
import { personalAccountNavigationConfig } from '@/config/worker-account-navigation.config';
import { withI18n } from '@/lib/i18n/with-i18n';
import { requireUserInServerComponent } from '@/lib/services/require-user-in-server-component';

// home imports
import { HomeMenuNavigation } from './_components/home-menu-navigation';
import { HomeMobileNavigation } from '@/app/worker/(user)/_components/home-mobile-navigation';
import { HomeSidebar } from '@/app/worker/(user)/_components/home-sidebar';
// import { loadUserWorkspace } from './_lib/server/load-user-workspace';
import { UserWorkspaceContextProvider } from '@/components/account/user-workspace-context';

async function RequesterHomeLayout({ children }: React.PropsWithChildren) {
  // Get the actual authenticated user
  const user = await requireUserInServerComponent();

  // Check if user has REQUESTER role
  if (user.role !== 'REQUESTER' && user.role !== 'ADMIN') {
    console.log(
      `User ${user.email} with role ${user.role} attempted to access requester layout`
    );
    redirect('/'); // Redirect to home page or appropriate page for non-requesters
  }

  // Create workspace with actual user data
  const workspace = {
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      firstName: user.firstName,
      lastName: user.lastName,
      country: user.country,
      identityVerificationStatus: user.identityVerificationStatus,
      inquiryId: user.inquiryId,
      pictureUrl: user.pictureUrl,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    },
  };

  const style = await getLayoutStyle();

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

      <UserWorkspaceContextProvider value={workspace}>
        {children}
      </UserWorkspaceContextProvider>
    </Page>
  );
}

export default withI18n(RequesterHomeLayout);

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
