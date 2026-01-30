import AuthGate from '../components/AuthGate';
import DashboardLayout from '../components/DashboardLayout';

export default function TransactionsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGate>
      <DashboardLayout>{children}</DashboardLayout>
    </AuthGate>
  );
}
