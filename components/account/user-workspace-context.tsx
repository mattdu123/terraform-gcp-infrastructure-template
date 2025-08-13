'use client';

import { createContext } from 'react';

import { User } from '@/lib/types/user';

interface UserWorkspace {
  user: User;
}

export const UserWorkspaceContext = createContext<UserWorkspace>(
  {} as UserWorkspace
);

export function UserWorkspaceContextProvider(
  props: React.PropsWithChildren<{
    value: UserWorkspace;
  }>
) {
  return (
    <UserWorkspaceContext.Provider value={props.value}>
      {props.children}
    </UserWorkspaceContext.Provider>
  );
}
