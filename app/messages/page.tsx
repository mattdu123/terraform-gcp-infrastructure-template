import { PageBody } from '@/components/ui/bcm/page';
import { withI18n } from '@/lib/i18n/with-i18n';
import { createI18nServerInstance } from '@/lib/i18n/i18n.server';
import { MessageContainer } from './_components/message-container';
import { UserProfileSidebar } from './_components/user-profile-sidebar';
import { MessagesSidebar } from './_components/messages-sidebar';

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

  return (
    <PageBody>
      <div className="flex">
        {/* Left Sidebar - Messages List */}

        <MessagesSidebar roomId={roomId} />

        {/* Middle Area - Chat Container */}
        <div className="flex-1 flex flex-col min-w-0">
          <MessageContainer roomId={roomId} />
        </div>

        {/* Right Sidebar - User Profile & Activity */}
        <UserProfileSidebar />
      </div>
    </PageBody>
  );
}

export default withI18n(MessagesPage);
