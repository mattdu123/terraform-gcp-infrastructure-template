import { User } from '@/lib/types/user';

import { Home, Users } from 'lucide-react';

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarItem,
} from '@/components/ui/bcm/sidebar';

import { TensoractIcon } from '@/components/common/icons';
import { ProfileAccountDropdownContainer } from '@/components/account/personal-account-dropdown-container';

export function AdminSidebar(props: { user: User }) {
  return (
    <Sidebar>
      <SidebarContent className={'py-4'}>
        <TensoractIcon />
      </SidebarContent>

      <SidebarContent className={'mt-5'}>
        <SidebarGroup label={'Admin'}>
          <SidebarItem end path={'/admin'} Icon={<Home className={'h-4'} />}>
            Home
          </SidebarItem>

          <SidebarItem
            path={'/admin/workers'}
            Icon={<Users className={'h-4'} />}
          >
            Workers
          </SidebarItem>

          <SidebarItem
            path={'/admin/requesters'}
            Icon={<Users className={'h-4'} />}
          >
            Requesters
          </SidebarItem>
        </SidebarGroup>
      </SidebarContent>

      <SidebarContent className={'absolute bottom-4'}>
        <ProfileAccountDropdownContainer user={props.user} />
      </SidebarContent>
    </Sidebar>
  );
}
