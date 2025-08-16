import { Navigate } from 'react-router';

export default function ProtectedRoute({
  isAuth,
  children
}: {
  isAuth:   boolean
  children: React.ReactNode
}) {
  if (!isAuth) return <Navigate to='/signin' replace />;
  
  return children;
}
