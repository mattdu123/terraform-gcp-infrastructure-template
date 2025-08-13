import { HomeMenuNavigation } from '@/app/requester/(user)/_components/home-menu-navigation';
import { HomeMobileNavigation } from '@/app/worker/(user)/_components/home-mobile-navigation';
import { HomeSidebar } from '@/app/worker/(user)/_components/home-sidebar';
import { UserWorkspaceContextProvider } from '@/components/account/user-workspace-context';
import { TensoractIcon } from '@/components/common/icons';
import { If } from '@/components/ui/bcm/if';
import {
  Page,
  PageLayoutStyle,
  PageMobileNavigation,
  PageNavigation,
} from '@/components/ui/bcm/page';
import { personalAccountNavigationConfig } from '@/config/worker-account-navigation.config';
import { requireUserInServerComponent } from '@/lib/services/require-user-in-server-component';
import { RoomSelectionProvider } from '@/app/messages/_context/room-selection-context';
import { cookies } from 'next/headers';

async function JobLayout({ children }: { children: React.ReactNode }) {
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
      <UserWorkspaceContextProvider value={workspace}>
        <RoomSelectionProvider initialUserId={user.id}>
          {children}
        </RoomSelectionProvider>
      </UserWorkspaceContextProvider>
    </Page>
  );
}

export default JobLayout;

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
