import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';

const KiteCallbackPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { handleKiteCallback, isAuthenticated } = useAuth();
  const [status, setStatus] = useState<'processing' | 'success' | 'error'>('processing');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const processCallback = async () => {
      // Check if user is authenticated
      if (!isAuthenticated) {
        console.log('User not authenticated, redirecting to auth');
        setStatus('error');
        setErrorMessage('You must be logged in to link your Kite account');
        setTimeout(() => navigate('/auth'), 2000);
        return;
      }

      // Get parameters from URL
      const requestToken = searchParams.get('request_token');
      const callbackStatus = searchParams.get('status');

      console.log('Callback params:', { requestToken, callbackStatus });

      // Check if linking was successful
      if (callbackStatus !== 'success' || !requestToken) {
        console.log('Callback failed or missing token');
        setStatus('error');
        setErrorMessage('Authentication failed or was cancelled by user');
        setTimeout(() => navigate('/link-account'), 3000);
        return;
      }

      try {
        console.log('Sending request token to backend...');
        // Send request token to backend
        const result = await handleKiteCallback(requestToken);

        console.log('Backend response:', result);

        if (result.success) {
          setStatus('success');
          setTimeout(() => navigate('/dashboard'), 2000);
        } else {
          setStatus('error');
          setErrorMessage(result.error || 'Failed to link account');
          setTimeout(() => navigate('/link-account'), 3000);
        }
      } catch (err: any) {
        console.error('Error processing callback:', err);
        setStatus('error');
        setErrorMessage(err.message || 'An unexpected error occurred');
        setTimeout(() => navigate('/link-account'), 3000);
      }
    };

    processCallback();
  }, [searchParams, navigate, handleKiteCallback, isAuthenticated]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-gray-200 p-8 text-center"
      >
        {status === 'processing' && (
          <>
            <div className="relative mb-6">
              <div className="w-20 h-20 mx-auto">
                <div className="w-20 h-20 border-4 border-indigo-200 rounded-full"></div>
                <div className="w-20 h-20 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin absolute top-0 left-1/2 -translate-x-1/2"></div>
              </div>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Linking your Kite account...
            </h2>
            <p className="text-gray-600">
              Please wait while we complete the setup.
            </p>
          </>
        )}

        {status === 'success' && (
          <>
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", duration: 0.6 }}
              className="mb-6"
            >
              <div className="w-20 h-20 mx-auto bg-green-100 rounded-full flex items-center justify-center">
                <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
            </motion.div>
            <h2 className="text-2xl font-bold text-green-600 mb-2">
              Success!
            </h2>
            <p className="text-gray-600 mb-1">
              Your Kite account has been linked successfully.
            </p>
            <p className="text-sm text-gray-500">
              Redirecting to dashboard...
            </p>
          </>
        )}

        {status === 'error' && (
          <>
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", duration: 0.6 }}
              className="mb-6"
            >
              <div className="w-20 h-20 mx-auto bg-red-100 rounded-full flex items-center justify-center">
                <svg className="w-10 h-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
            </motion.div>
            <h2 className="text-2xl font-bold text-red-600 mb-2">
              Error
            </h2>
            <p className="text-gray-600 mb-1">
              {errorMessage}
            </p>
            <p className="text-sm text-gray-500">
              Redirecting back...
            </p>
          </>
        )}
      </motion.div>
    </div>
  );
};

export default KiteCallbackPage;