import { verifySession } from '@lib/auth/session';
import { AdminLayout } from '@components/admin/admin-layout';
import { ReactNode } from 'react';

export const metadata = {
  title: 'Admin Portal | Anas Dental Services',
  description: 'Administrative portal for Anas Dental Services clinic management.',
};

export default async function AdminRootLayout({ children }: { children: ReactNode }) {
  // Server-side session validation
  const session = await verifySession();

  // If no active session (e.g., on /admin/login), render children without the admin shell
  if (!session) {
    return <>{children}</>;
  }

  // Render full admin layout shell with authenticated session info
  return (
    <AdminLayout
      user={{
        name: session.name,
        email: session.email,
        role: session.role,
      }}
    >
      {children}
    </AdminLayout>
  );
}
