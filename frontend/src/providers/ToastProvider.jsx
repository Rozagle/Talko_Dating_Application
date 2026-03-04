import { Toaster } from 'react-hot-toast';

export const ToastProvider = () => {
  return (
    <Toaster
      position="top-center"
      toastOptions={{
        style: {
          background: '#222222',
          color: '#ffffff',
          borderRadius: '100px',
          fontWeight: 'bold',
          fontSize: '14px',
          padding: '12px 24px',
          boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
        },
        success: {
          iconTheme: {
            primary: '#1D9BF0', 
            secondary: '#ffffff',
          },
        },
        error: {
          style: {
            background: '#FEF2F2',
            color: '#DC2626',
            border: '1px solid #FEE2E2',
          },
          iconTheme: {
            primary: '#DC2626',
            secondary: '#FEF2F2',
          },
        },
      }}
    />
  );
};