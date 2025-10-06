import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Link2, CheckCircle, Shield, Zap, Lock } from 'lucide-react';
import { motion } from 'framer-motion';

const AccountLinkingPage: React.FC = () => {
  const { isKiteLinked, linkKiteAccount } = useAuth();
  const { showToast } = useToast();
  const [linking, setLinking] = useState(false);

  const handleLinkAccount = async () => {
    setLinking(true);
    try {
      await linkKiteAccount();
      showToast('Redirecting to Zerodha Kite...', 'info');
    } catch (error) {
      showToast('Failed to link account. Please try again.', 'error');
    } finally {
      setLinking(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12"
      >
        <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-100 rounded-2xl mb-4">
          <Link2 className="w-8 h-8 text-indigo-600" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Link Your Trading Account</h1>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Connect your Zerodha Kite account to automatically sync your trades and build your trading journal effortlessly.
        </p>
      </motion.div>

      {isKiteLinked ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-green-50 border border-green-200 rounded-2xl p-8 text-center"
        >
          <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-green-900 mb-2">Account Linked Successfully!</h2>
          <p className="text-green-700 mb-6">
            Your Zerodha Kite account is now connected. Your trades will be automatically synced daily at 4 PM IST.
          </p>
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-100 rounded-lg">
            <div className="w-2 h-2 bg-green-600 rounded-full animate-pulse"></div>
            <span className="text-sm font-medium text-green-900">Active and Syncing</span>
          </div>
        </motion.div>
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 text-center"
            >
              <div className="inline-flex items-center justify-center w-12 h-12 bg-indigo-100 rounded-lg mb-4">
                <Zap className="w-6 h-6 text-indigo-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Automated Sync</h3>
              <p className="text-sm text-gray-600">
                All your trades are automatically fetched and organized daily at 4 PM IST.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 text-center"
            >
              <div className="inline-flex items-center justify-center w-12 h-12 bg-green-100 rounded-lg mb-4">
                <Shield className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Secure Connection</h3>
              <p className="text-sm text-gray-600">
                Bank-level encryption keeps your trading data safe and private.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 text-center"
            >
              <div className="inline-flex items-center justify-center w-12 h-12 bg-purple-100 rounded-lg mb-4">
                <Lock className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Read-Only Access</h3>
              <p className="text-sm text-gray-600">
                We only read your trade history. No trading permissions required.
              </p>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8"
          >
            <h2 className="text-xl font-bold text-gray-900 mb-4">How to Link Your Account</h2>
            <ol className="space-y-4 mb-8">
              <li className="flex gap-4">
                <span className="flex-shrink-0 w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center font-semibold">
                  1
                </span>
                <div>
                  <p className="font-medium text-gray-900">Click the "Link Zerodha Kite" button below</p>
                  <p className="text-sm text-gray-600 mt-1">You'll be redirected to Zerodha's secure login page</p>
                </div>
              </li>
              <li className="flex gap-4">
                <span className="flex-shrink-0 w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center font-semibold">
                  2
                </span>
                <div>
                  <p className="font-medium text-gray-900">Log in to your Zerodha account</p>
                  <p className="text-sm text-gray-600 mt-1">Use your Zerodha credentials to authenticate</p>
                </div>
              </li>
              <li className="flex gap-4">
                <span className="flex-shrink-0 w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center font-semibold">
                  3
                </span>
                <div>
                  <p className="font-medium text-gray-900">Authorize read-only access</p>
                  <p className="text-sm text-gray-600 mt-1">Grant permission to fetch your trade history</p>
                </div>
              </li>
              <li className="flex gap-4">
                <span className="flex-shrink-0 w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center font-semibold">
                  4
                </span>
                <div>
                  <p className="font-medium text-gray-900">Start journaling automatically</p>
                  <p className="text-sm text-gray-600 mt-1">Your trades will sync daily and appear in your journal</p>
                </div>
              </li>
            </ol>

            <button
              onClick={handleLinkAccount}
              disabled={linking}
              className="w-full bg-indigo-600 text-white py-4 rounded-xl font-semibold hover:bg-indigo-700 transition-colors disabled:bg-indigo-400 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-lg"
            >
              <Link2 className="w-6 h-6" />
              {linking ? 'Connecting...' : 'Link Zerodha Kite Account'}
            </button>

            <p className="text-xs text-gray-500 text-center mt-4">
              By linking your account, you agree to our Terms of Service and Privacy Policy
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="bg-blue-50 border border-blue-200 rounded-xl p-6"
          >
            <h3 className="font-semibold text-blue-900 mb-2">Need Help?</h3>
            <p className="text-sm text-blue-700 mb-3">
              If you face any issues while linking your account, please check:
            </p>
            <ul className="text-sm text-blue-700 space-y-1 list-disc list-inside">
              <li>Your Zerodha credentials are correct</li>
              <li>You have an active Zerodha trading account</li>
              <li>Your browser allows pop-ups from this site</li>
            </ul>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default AccountLinkingPage;