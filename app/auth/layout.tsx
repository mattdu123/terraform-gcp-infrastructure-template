import { TensoractIcon } from '@/components/common/icons';
import { AuthLayoutShell } from './_components/auth-layout-shell';

function AuthLayout({ children }: React.PropsWithChildren) {
  return <AuthLayoutShell Logo={TensoractIcon}>{children}</AuthLayoutShell>;
}

export default AuthLayout;
