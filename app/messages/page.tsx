import { PageBody } from '@/components/ui/bcm/page';
import { withI18n } from '@/lib/i18n/with-i18n';
import { createI18nServerInstance } from '@/lib/i18n/i18n.server';
import { MessageContainer } from './_components/message-container';
// import { UserProfileSidebar } from './_components/user-profile-sidebar';
import { MessagesSidebar } from './_components/messages-sidebar';
import { requireUserInServerComponent } from '@/lib/services/require-user-in-server-component';
import { RoomSelectionProvider } from './_context/room-selection-context';

export const metadata = async () => {
  const i18n = await createI18nServerInstance();
  const title = i18n.t('worker:messagesPageTitle');

  return {
    title,
  };
};

async function MessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ roomId: string }>;
}) {
  const { roomId } = await searchParams;
  const user = await requireUserInServerComponent();

  return (
    <PageBody>
      <RoomSelectionProvider initialUserId={user.id}>
        <div className="flex">
          <MessagesSidebar roomId={roomId} userId={user.id} />

          {/* Middle Area - Chat Container */}
          <div className="flex-1 flex flex-col min-w-0">
            <MessageContainer roomId={roomId} userId={user.id} />
          </div>

          {/* Right Sidebar - User Profile & Activity */}
          {/* <UserProfileSidebar /> */}
        </div>
      </RoomSelectionProvider>
    </PageBody>
  );
}

export default withI18n(MessagesPage);
