/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AppShell } from './components/AppShell';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ToastBanner } from './components/ToastBanner';
import { SchoolProvider, useSchool } from './context/SchoolContext';
import { DashboardScreen } from './screens/DashboardScreen';
import { FeesScreen } from './screens/FeesScreen';
import { LoginScreen } from './screens/LoginScreen';
import { NoticesScreen } from './screens/NoticesScreen';
import { StaffScreen } from './screens/StaffScreen';
import { StudentsScreen } from './screens/StudentsScreen';
import { TeacherAttendanceScreen } from './screens/TeacherAttendanceScreen';
import { TransportScreen } from './screens/TransportScreen';

function AppRouter() {
  const { screen, session } = useSchool();

  if (screen === 'login') {
    return (
      <>
        <LoginScreen />
        <ToastBanner />
        <OfflineIndicator />
      </>
    );
  }

  if (screen === 'attendance' || session?.role === 'teacher') {
    return (
      <>
        <TeacherAttendanceScreen />
        <ToastBanner />
        <OfflineIndicator />
      </>
    );
  }

  let content = <DashboardScreen />;
  if (screen === 'students') content = <StudentsScreen />;
  else if (screen === 'fees') content = <FeesScreen />;
  else if (screen === 'staff') {
    content = session?.role === 'clerk' ? <DashboardScreen /> : <StaffScreen />;
  } else if (screen === 'transport') content = <TransportScreen />;
  else if (screen === 'notices') content = <NoticesScreen />;

  return (
    <>
      <AppShell>{content}</AppShell>
      <ToastBanner />
      <OfflineIndicator />
    </>
  );
}

export default function App() {
  return (
    <SchoolProvider>
      <AppRouter />
    </SchoolProvider>
  );
}
