'use client';

import { User } from '@/lib/types/user';
import { ProfileCard } from './profile-card';

interface WorkerSideBarProps {
  user: User;
}

export function WorkerSideBar({ user }: WorkerSideBarProps) {
  return <ProfileCard user={user} />;
}
