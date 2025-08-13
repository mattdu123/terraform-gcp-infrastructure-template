import { cache } from 'react';
import { requireUserInServerComponent } from './require-user-in-server-component';

export type UserWorkspace = Awaited<ReturnType<typeof loadUserWorkspace>>;

/**
 * @name loadUserWorkspace
 * @description
 * Load the user workspace data. It's a cached per-request function that fetches the user workspace data.
 * It can be used across the server _components to load the user workspace data.
 */
export const loadUserWorkspace = cache(workspaceLoader);

async function workspaceLoader() {
  const user = await requireUserInServerComponent();
  return {
    user,
  };
}
