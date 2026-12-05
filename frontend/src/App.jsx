import { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '@/context/AuthContext';
import { StayProvider } from '@/context/StayContext';
import { MainLayout } from '@/components/layout/MainLayout';
import { ProtectedRoute } from '@/components/layout/ProtectedRoute';
import { ErrorBoundary, Skeleton } from '@/components/ui';

const HomePage = lazy(() => import('@/pages/HomePage'));
const ListingsPage = lazy(() => import('@/pages/ListingsPage'));
const PropertyDetailPage = lazy(() => import('@/pages/PropertyDetailPage'));
const LoginPage = lazy(() => import('@/pages/LoginPage'));
const RegisterPage = lazy(() => import('@/pages/RegisterPage'));
const WishlistPage = lazy(() => import('@/pages/WishlistPage'));
const BookingsPage = lazy(() => import('@/pages/BookingsPage'));
const ProfilePage = lazy(() => import('@/pages/ProfilePage'));
const HostDashboardPage = lazy(() => import('@/pages/HostDashboardPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

function PageLoader() {
  return (
    <div className="container-app space-y-6 py-12">
      <Skeleton className="h-10 w-64" />
      <Skeleton className="h-72 w-full rounded-3xl" />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <StayProvider>
          <BrowserRouter>
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 3500,
                style: {
                  background: '#1C1917',
                  color: '#FAF8F5',
                  borderRadius: '12px',
                  fontSize: '14px',
                  padding: '12px 16px',
                },
              }}
            />
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route element={<MainLayout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/listings" element={<ListingsPage />} />
                  <Route path="/properties/:id" element={<PropertyDetailPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />

                  <Route
                    path="/wishlist"
                    element={
                      <ProtectedRoute>
                        <WishlistPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/bookings"
                    element={
                      <ProtectedRoute>
                        <BookingsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/profile"
                    element={
                      <ProtectedRoute>
                        <ProfilePage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/host"
                    element={
                      <ProtectedRoute requireHost>
                        <HostDashboardPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="*" element={<NotFoundPage />} />
                </Route>
              </Routes>
            </Suspense>
          </BrowserRouter>
        </StayProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
