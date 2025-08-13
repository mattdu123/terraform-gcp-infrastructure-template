import {
  Sidebar,
  SidebarContent,
  SidebarNavigation,
} from '@components/ui/bcm/sidebar';

import { ProfileAccountDropdownContainer } from '@components/account/personal-account-dropdown-container';
import { personalAccountNavigationConfig } from '@/config/worker-account-navigation.config';
import { UserNotifications } from '@/app/worker/(user)/_components/user-notification';

// home imports
import type { UserWorkspace } from '../_lib/server/load-user-workspace';

interface HomeSidebarProps {
  workspace: UserWorkspace;
}

export function HomeSidebar(props: HomeSidebarProps) {
  const { user } = props.workspace;
  const collapsed = personalAccountNavigationConfig.sidebarCollapsed;

  return (
    <Sidebar collapsed={collapsed}>
      <SidebarContent className={'h-16 justify-center'}>
        <div className={'flex items-center justify-between space-x-2'}>
          <div className={'hidden group-aria-[expanded=true]/sidebar:block'}>
            <UserNotifications userId={user.id} />
          </div>
        </div>
      </SidebarContent>

      <SidebarContent className={`mt-5 h-[calc(100%-160px)] overflow-y-auto`}>
        <SidebarNavigation config={personalAccountNavigationConfig} />
      </SidebarContent>

      <div className={'absolute bottom-4 left-0 w-full'}>
        <SidebarContent>
          <ProfileAccountDropdownContainer user={user} />
        </SidebarContent>
      </div>
    </Sidebar>
  );
}
