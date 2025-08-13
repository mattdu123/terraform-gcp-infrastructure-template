import { notFound } from 'next/navigation';

// Mock function to check if user is super admin
// Replace this with your actual backend call
async function isSuperAdmin(): Promise<boolean> {
  // TODO: Replace with actual backend API call
  // Example: const response = await fetch('/auth/check-super-admin');
  // return response.ok && (await response.json()).isSuperAdmin;

  // For now, return true for development
  return true;
}

type LayoutOrPageComponent<Params> = React.ComponentType<Params>;

/**
 * AdminGuard is a server component wrapper that checks if the user is a super-admin before rendering the component.
 * If the user is not a super-admin, we redirect to a 404.
 * @param Component - The Page or Layout component to wrap
 */
export function AdminGuard<Params extends object>(
  Component: LayoutOrPageComponent<Params>
) {
  return async function AdminGuardServerComponentWrapper(params: Params) {
    const isUserSuperAdmin = await isSuperAdmin();

    // if the user is not a super-admin, we redirect to a 404
    if (!isUserSuperAdmin) {
      notFound();
    }

    return <Component {...params} />;
  };
}
