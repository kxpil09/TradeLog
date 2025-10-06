import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { TrendingUp, ArrowRight, Zap, BarChart3, Lightbulb, Check } from 'lucide-react';
import Footer from '../components/Footer';

const PublicNavbar = () => (
  <header className="absolute top-0 left-0 right-0 z-30 py-4">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <nav className="flex justify-between items-center">
        <Link to="/" className="flex items-center gap-2">
          <div className="bg-white/20 backdrop-blur-sm p-2 rounded-lg">
            <TrendingUp className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold text-white">TradeLog</span>
        </Link>
        <div className="hidden md:flex items-center gap-6 text-white font-medium">
          <a href="#features" className="hover:text-gray-200 transition">Features</a>
          <a href="#pricing" className="hover:text-gray-200 transition">Pricing</a>
          <a href="#testimonials" className="hover:text-gray-200 transition">Testimonials</a>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/auth" className="px-4 py-2 text-white font-medium rounded-lg hover:bg-white/10 transition">
            Login
          </Link>
          <Link to="/auth" className="px-4 py-2 bg-white text-indigo-600 font-semibold rounded-lg hover:bg-gray-200 transition">
            Sign Up
          </Link>
        </div>
      </nav>
    </div>
  </header>
);

const LandingPage: React.FC = () => {
  return (
    <div className="bg-white">
      <PublicNavbar />

      {/* Hero Section */}
      <section className="relative bg-gray-900 text-white pt-32 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-900 via-purple-900 to-indigo-900 animate-gradient-x opacity-80"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-4xl md:text-6xl font-extrabold tracking-tight"
          >
            The Future of Trading Journals is Here.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="mt-6 max-w-3xl mx-auto text-lg md:text-xl text-gray-300"
          >
            Automate your trade logging with Zerodha Kite integration. Focus on what matters: analyzing your performance, not manual data entry.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="mt-10"
          >
            <Link
              to="/auth"
              className="inline-flex items-center gap-2 px-8 py-4 bg-indigo-600 text-white font-semibold rounded-lg shadow-lg hover:bg-indigo-700 transition transform hover:scale-105"
            >
              Get Started for Free <ArrowRight className="w-5 h-5" />
            </Link>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.6 }}
            className="mt-16"
          >
            <img src="https://i.ibb.co/67X3xfS/tradelog-og-image.png" alt="Dashboard Preview" className="rounded-xl shadow-2xl mx-auto" />
          </motion.div>
        </div>
      </section>

      {/* As Featured In Section */}
      <section className="py-12 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h3 className="text-center text-sm font-semibold text-gray-500 uppercase tracking-wider">As Featured In</h3>
          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center text-gray-500 text-xl font-medium">The Economic Times</div>
            <div className="text-center text-gray-500 text-xl font-medium">Moneycontrol</div>
            <div className="text-center text-gray-500 text-xl font-medium">Livemint</div>
            <div className="text-center text-gray-500 text-xl font-medium">Business Standard</div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold text-gray-900">Everything you need. Nothing you don't.</h2>
            <p className="mt-4 text-lg text-gray-600">TradeLog is built with the modern Indian trader in mind. Clean, simple, and powerful.</p>
          </div>
          <div className="mt-16 grid md:grid-cols-3 gap-12">
            <div className="text-center">
              <div className="flex items-center justify-center h-12 w-12 rounded-lg bg-indigo-100 text-indigo-600 mx-auto">
                <Zap className="h-6 w-6" />
              </div>
              <h3 className="mt-6 text-xl font-bold text-gray-900">Automated Journaling</h3>
              <p className="mt-2 text-base text-gray-600">Connect your Zerodha Kite account and let us handle the rest. Your trades are synced automatically at the end of each day.</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center h-12 w-12 rounded-lg bg-indigo-100 text-indigo-600 mx-auto">
                <BarChart3 className="h-6 w-6" />
              </div>
              <h3 className="mt-6 text-xl font-bold text-gray-900">Powerful Analytics</h3>
              <p className="mt-2 text-base text-gray-600">Go beyond P&L. Understand your win rate, average profit/loss, best-performing scrips, and more with our interactive charts.</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center h-12 w-12 rounded-lg bg-indigo-100 text-indigo-600 mx-auto">
                <Lightbulb className="h-6 w-6" />
              </div>
              <h3 className="mt-6 text-xl font-bold text-gray-900">Actionable Insights</h3>
              <p className="mt-2 text-base text-gray-600">Add personal notes to each trading day. Tag your setups, mistakes, and learnings to identify patterns in your behavior.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-extrabold text-gray-900 text-center">Loved by traders across India</h2>
          <div className="mt-16 grid md:grid-cols-2 gap-8">
            <div className="bg-white p-8 rounded-xl shadow-md">
              <p className="text-gray-700 text-lg">"TradeLog has been a game-changer for my discipline. I can finally see where I'm going wrong without spending hours on a spreadsheet."</p>
              <div className="mt-6 flex items-center gap-4">
                <img className="h-12 w-12 rounded-full" src="https://i.pravatar.cc/150?u=ankit" alt="Ankit S" />
                <div>
                  <p className="font-bold text-gray-900">Ankit S.</p>
                  <p className="text-gray-600">F&O Trader</p>
                </div>
              </div>
            </div>
            <div className="bg-white p-8 rounded-xl shadow-md">
              <p className="text-gray-700 text-lg">"The best part is the simplicity. It does one thing and does it perfectly. The automated sync from Kite is flawless."</p>
              <div className="mt-6 flex items-center gap-4">
                <img className="h-12 w-12 rounded-full" src="https://i.pravatar.cc/150?u=priya" alt="Priya M" />
                <div>
                  <p className="font-bold text-gray-900">Priya M.</p>
                  <p className="text-gray-600">Equity Investor</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold text-gray-900">Simple, transparent pricing.</h2>
            <p className="mt-4 text-lg text-gray-600">Choose the plan that's right for you. Cancel anytime.</p>
          </div>
          <div className="mt-16 max-w-3xl mx-auto grid md:grid-cols-2 gap-8">
            <div className="border border-gray-200 rounded-xl p-8">
              <h3 className="text-2xl font-bold">Free</h3>
              <p className="mt-2 text-gray-600">For casual traders getting started.</p>
              <p className="mt-6 text-4xl font-extrabold">₹0</p>
              <ul className="mt-8 space-y-4 text-gray-600">
                <li className="flex items-center gap-3"><Check className="w-5 h-5 text-indigo-600" />Automated Sync</li>
                <li className="flex items-center gap-3"><Check className="w-5 h-5 text-indigo-600" />Basic Analytics</li>
                <li className="flex items-center gap-3"><Check className="w-5 h-5 text-indigo-600" />30-day History</li>
              </ul>
              <Link to="/auth" className="mt-8 block w-full text-center px-6 py-3 border border-indigo-600 text-indigo-600 font-semibold rounded-lg hover:bg-indigo-50 transition">Get Started</Link>
            </div>
            <div className="border-2 border-indigo-600 rounded-xl p-8 relative">
              <span className="absolute top-0 -translate-y-1/2 bg-indigo-600 text-white px-3 py-1 text-sm font-semibold rounded-full">Most Popular</span>
              <h3 className="text-2xl font-bold">Pro</h3>
              <p className="mt-2 text-gray-600">For serious traders who need an edge.</p>
              <p className="mt-6 text-4xl font-extrabold">₹199 <span className="text-lg font-medium text-gray-500">/ month</span></p>
              <ul className="mt-8 space-y-4 text-gray-600">
                <li className="flex items-center gap-3"><Check className="w-5 h-5 text-indigo-600" />Everything in Free, plus:</li>
                <li className="flex items-center gap-3"><Check className="w-5 h-5 text-indigo-600" />Unlimited History</li>
                <li className="flex items-center gap-3"><Check className="w-5 h-5 text-indigo-600" />Advanced Analytics</li>
                <li className="flex items-center gap-3"><Check className="w-5 h-5 text-indigo-600" />Export Data</li>
                <li className="flex items-center gap-3"><Check className="w-5 h-5 text-indigo-600" />Priority Support</li>
              </ul>
              <Link to="/auth" className="mt-8 block w-full text-center px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition">Go Pro</Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gray-900">
        <div className="max-w-3xl mx-auto text-center py-16 px-4 sm:py-20 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-extrabold text-white">
            <span className="block">Ready to take your trading</span>
            <span className="block text-indigo-400">to the next level?</span>
          </h2>
          <Link to="/auth" className="mt-8 w-full inline-flex items-center justify-center px-5 py-3 border border-transparent text-base font-medium rounded-md text-indigo-600 bg-white hover:bg-indigo-50 sm:w-auto">
            Sign Up Now
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default LandingPage;
