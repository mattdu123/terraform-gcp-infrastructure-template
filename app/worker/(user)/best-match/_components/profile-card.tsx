import { User } from '@/lib/types/user';
import Link from 'next/link';

interface ProfileCardProps {
  user: User;
}

export function ProfileCard({ user }: ProfileCardProps) {
  const fullName = `${user.firstName} ${user.lastName}`;
  const profileImage =
    user.pictureUrl || 'https://randomuser.me/api/portraits/men/32.jpg';
  const profileLink = `/worker/${user.id}`;

  return (
    <div className="bg-white rounded-xl shadow p-5 w-72 flex flex-col items-center gap-2">
      <img
        src={profileImage}
        alt="Profile"
        className="w-16 h-16 rounded-full object-cover border-2 border-gray-200"
      />
      <Link
        href={profileLink}
        className="text-lg font-semibold text-black hover:underline"
      >
        {fullName}
      </Link>
      <div className="text-gray-600 text-sm text-center w-full truncate">
        {user.email}
      </div>
      <a
        href="#"
        className="text-green-600 text-sm font-medium hover:underline mt-2"
      >
        Complete your profile
      </a>
      <div className="w-full flex items-center gap-2 mt-2">
        <div className="flex-1 h-1 bg-black rounded" />
        <span className="text-xs text-gray-700">100%</span>
      </div>
    </div>
  );
}
