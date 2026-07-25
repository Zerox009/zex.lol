import { AuthProvider } from './context/AuthContext';
import { useRouter } from './lib/router';
import { HomePage } from './pages/HomePage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { ProfilePage } from './pages/ProfilePage';

function Routes() {
  const { route } = useRouter();

  switch (route.name) {
    case 'home':
      return <HomePage />;
    case 'login':
      return <AuthPage mode="login" />;
    case 'signup':
      return <AuthPage mode="signup" />;
    case 'dashboard':
      return <DashboardPage />;
    case 'profile':
      return <ProfilePage username={route.username} />;
    default:
      return <HomePage />;
  }
}

function App() {
  return (
    <AuthProvider>
      <Routes />
    </AuthProvider>
  );
}

export default App;
