import { Suspense, lazy } from 'react';
import { Routes, Route, Outlet } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import '@stream-io/video-react-sdk/dist/css/styles.css';

import ProtectedLayout from './lib/ProtectedLayout';
import { StreamVideoProvider } from './providers/StreamVideoProvider';
import { ToastProvider } from './providers/ToastProvider';

const SignUpPage = lazy(() => import('./pages/SignUpPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const HomePage = lazy(() => import('./pages/HomePage'));
const OnboardingPage = lazy(() => import('./pages/OnboardingPage'));
const CallPage = lazy(() => import('./pages/CallPage'));
const NotificationPage = lazy(() => import('./pages/NotificationPage'));
const FriendsPage = lazy(() => import('./pages/Friends'));
const ExplorerPage = lazy(() => import('./pages/Explore'));
const MapPage = lazy(() => import('./pages/MapPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));

const LoadingScreen = () => (
  <div key="global-app-loader" className="h-screen flex items-center justify-center bg-[#F7F9F9]">
    <Loader2 className="w-10 h-10 animate-spin text-[#1D9BF0]" />
  </div>
);

const StreamAppWrapper = () => {
  return (
    <StreamVideoProvider>
      <Suspense fallback={<LoadingScreen />}>
        <Outlet />
      </Suspense>
    </StreamVideoProvider>
  );
};

function App() {
  return (
    <div key="app-root-container">
      <Routes>
        {/* Public (Açık) Rotalar */}
        <Route path="/signup" element={
          <Suspense fallback={<LoadingScreen />}>
            <SignUpPage />
          </Suspense>
        } />
        <Route path="/login" element={
          <Suspense fallback={<LoadingScreen />}>
            <LoginPage />
          </Suspense>
        } />

        <Route element={<ProtectedLayout />}>
          <Route element={<StreamAppWrapper />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/chat/:id" element={<HomePage />} />
            <Route path="/friends" element={<FriendsPage />} />
            <Route path="/notifications" element={<NotificationPage />} />
            <Route path="/explore" element={<ExplorerPage />} />
            <Route path="/map" element={<MapPage />} /> 
            <Route path="/call/:callId" element={<CallPage />} />
            <Route path="/onboarding" element={<OnboardingPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Route>        
        </Route>

        {/* 404 Sayfası */}
        <Route path="*" element={
          <div className="h-screen flex flex-col items-center justify-center bg-gray-50">
            <h1 className="text-4xl font-black text-gray-900 mb-2">404</h1>
            <p className="font-bold text-gray-500">Page Not Found</p>
          </div>
        } />
      </Routes>
      <ToastProvider />
    </div>
  );
}

export default App;