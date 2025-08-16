import AppRoutes from '@/routes/AppRoutes';
import { BrowserRouter } from 'react-router';
import Header from './components/Header';
import { useAuth } from './hooks/useAuth';

export default function App() {
  const userIsLoggedIn = useAuth();

  return (
    <>
      <Header userIsLoggedIn={userIsLoggedIn} />
      <BrowserRouter>
        <AppRoutes userIsLoggedIn={userIsLoggedIn} />
      </BrowserRouter>
    </>
  );
}