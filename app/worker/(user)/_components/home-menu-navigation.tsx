import { TensoractIcon } from '@/components/common/icons';
import { ProfileAccountDropdownContainer } from '@/components/account/personal-account-dropdown-container';

// home imports
import { UserNotifications } from './user-notification';
import { type UserWorkspace } from '../_lib/server/load-user-workspace';

import { SearchWithCategoryDropdown } from './search-dropdown';
import { BorderedNavigationMenu } from '@/components/ui/bcm/bordered-navigation-menu';
import { RequesterBorderedNavigationMenu } from '@/components/ui/bcm/requester-bordered-navigation-menu';

export function HomeMenuNavigation(props: { workspace: UserWorkspace }) {
  const { user } = props.workspace;

  return (
    <div className={'flex w-full flex-1 justify-between items-center'}>
      <div className={'flex items-center space-x-8'}>
        <TensoractIcon />
        {user.role === 'WORKER' ? (
          <BorderedNavigationMenu />
        ) : (
          <RequesterBorderedNavigationMenu />
        )}
      </div>
      <SearchWithCategoryDropdown />
      <div className={'flex justify-end space-x-2.5'}>
        <UserNotifications userId={user.id} />

        <ProfileAccountDropdownContainer user={user} />
      </div>
    </div>
  );
}
