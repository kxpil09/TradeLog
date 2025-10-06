import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../config/api';
import MetricCard from '../components/MetricCard';
import Loader from '../components/Loader';
import { TrendingUp, TrendingDown, Activity, Award, Calendar, DollarSign, Target, Percent } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { calculateDashboardMetrics } from '../utils/mockData';
import { JournalEntry } from '../types';

const DashboardPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const { isKiteLinked } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadJournalData();
  }, []);

  const loadJournalData = async () => {
    try {
      const response = await api.get('/journal');
      const entries = response.data.data.map((entry: any) => ({
        ...entry,
        date: new Date(entry.date),
        trades: entry.trades || [],
      }));
      setJournalEntries(entries);
    } catch (error) {
      console.error('Failed to load journal data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Loader />
      </div>
    );
  }

  const metrics = calculateDashboardMetrics(journalEntries);

  const cumulativePnlData = journalEntries
    .slice()
    .reverse()
    .map((entry, index, arr) => ({
      date: entry.date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
      pnl: arr.slice(0, index + 1).reduce((sum, e) => sum + e.totalPnl, 0),
    }));

  const dailyPnlData = journalEntries.slice(0, 10).reverse().map(entry => ({
    date: entry.date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
    pnl: entry.totalPnl,
  }));

  const symbolPnlData = journalEntries
    .flatMap(e => e.trades)
    .reduce((acc, trade) => {
      const existing = acc.find(item => item.symbol === trade.symbol);
      if (existing) {
        existing.pnl += trade.netPnl;
      } else {
        acc.push({ symbol: trade.symbol, pnl: trade.netPnl });
      }
      return acc;
    }, [] as Array<{ symbol: string; pnl: number }>)
    .sort((a, b) => b.pnl - a.pnl)
    .slice(0, 5);

  const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {!isKiteLinked && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
          <div className="flex items-start gap-3">
            <Activity className="w-5 h-5 text-yellow-600 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-medium text-yellow-900">Link your Zerodha Kite account</h3>
              <p className="text-sm text-yellow-700 mt-1">
                {journalEntries.length === 0 
                  ? "No trading data found. Link your account to start automatic journaling."
                  : "Currently showing limited data. Link your account for automatic daily sync."}
              </p>
              <button
                onClick={() => navigate('/link-account')}
                className="mt-3 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors text-sm font-medium"
              >
                Link Account Now
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Overview of your trading performance</p>
      </div>

      {journalEntries.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500">No trading data available. Link your Kite account to get started.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <MetricCard
              title="Total P&L"
              value={`₹${metrics.totalPnl.toFixed(2)}`}
              icon={DollarSign}
              trend={metrics.totalPnl >= 0 ? 'up' : 'down'}
            />
            <MetricCard
              title="Win Rate"
              value={`${metrics.winRate.toFixed(1)}%`}
              icon={Percent}
              trend={metrics.winRate >= 50 ? 'up' : 'down'}
            />
            <MetricCard
              title="Total Trades"
              value={metrics.totalTrades}
              icon={Activity}
            />
            <MetricCard
              title="Best Day"
              value={`₹${metrics.bestDay.toFixed(2)}`}
              icon={Award}
              trend="up"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <MetricCard
              title="Worst Day"
              value={`₹${metrics.worstDay.toFixed(2)}`}
              icon={TrendingDown}
              trend="down"
            />
            <MetricCard
              title="Avg Win"
              value={`₹${metrics.avgWin.toFixed(2)}`}
              icon={TrendingUp}
              trend="up"
            />
            <MetricCard
              title="Avg Loss"
              value={`₹${metrics.avgLoss.toFixed(2)}`}
              icon={TrendingDown}
              trend="down"
            />
            <MetricCard
              title="Trading Days"
              value={journalEntries.length}
              icon={Calendar}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Cumulative P&L</h2>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={cumulativePnlData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(value: number) => `₹${value.toFixed(2)}`} />
                  <Line type="monotone" dataKey="pnl" stroke="#4f46e5" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Daily P&L (Last 10 Days)</h2>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={dailyPnlData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(value: number) => `₹${value.toFixed(2)}`} />
                  <Bar dataKey="pnl" fill="#4f46e5" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {symbolPnlData.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">P&L by Symbol (Top 5)</h2>
              <div className="flex flex-col md:flex-row items-center justify-center gap-8">
                <ResponsiveContainer width="100%" height={300} className="md:w-1/2">
                  <PieChart>
                    <Pie
                      data={symbolPnlData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ symbol, percent }) => `${symbol} (${(percent * 100).toFixed(0)}%)`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="pnl"
                    >
                      {symbolPnlData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => `₹${value.toFixed(2)}`} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-3 md:w-1/2">
                  {symbolPnlData.map((item, index) => (
                    <div key={item.symbol} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-4 h-4 rounded" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                        <span className="font-medium text-gray-900">{item.symbol}</span>
                      </div>
                      <span className={`font-semibold ${item.pnl >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        ₹{item.pnl.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default DashboardPage;