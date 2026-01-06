import { Navigate, Outlet } from 'react-router-dom';
import { useAdminAuth } from '../context/AdminAuthContext';
import { Loader, Center } from '@mantine/core';

export default function ProtectedRoute() {
  const { token, loading } = useAdminAuth();

  // DEBUG: This is the most important log. It shows what ProtectedRoute sees.
  console.log('PROTECTED ROUTE: Checking auth -> Loading:', loading, '| Token:', token);

  if (loading) {
    console.log('PROTECTED ROUTE: Showing loader because loading is true.'); // DEBUG
    return (
      <Center style={{ height: '100vh' }}>
        <Loader />
      </Center>
    );
  }

  if (!token) {
    console.log('PROTECTED ROUTE: Redirecting to /login because token is missing.'); // DEBUG
    return <Navigate to="/login" replace />;
  }

  console.log('PROTECTED ROUTE: Access granted. Rendering page.'); // DEBUG
  return <Outlet />;
}