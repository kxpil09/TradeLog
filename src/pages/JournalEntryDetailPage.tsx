import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../config/api';
import { ArrowLeft, Save, TrendingUp, TrendingDown } from 'lucide-react';
import { motion } from 'framer-motion';
import Loader from '../components/Loader';
import { useToast } from '../context/ToastContext';
import { JournalEntry } from '../types';

const JournalEntryDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [entry, setEntry] = useState<JournalEntry | null>(null);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadEntryData();
  }, [id]);

  const loadEntryData = async () => {
    try {
      const response = await api.get(`/journal/${id}`);
      const entryData = response.data.data;
      const processedEntry = {
        ...entryData,
        date: new Date(entryData.date),
        trades: entryData.trades || [],
      };
      setEntry(processedEntry);
      setNotes(processedEntry.notes);
    } catch (error) {
      console.error('Failed to load entry:', error);
      showToast('Failed to load journal entry', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveNotes = async () => {
    setSaving(true);
    try {
      await api.put(`/journal/${id}/notes`, { notes });
      if (entry) {
        setEntry({ ...entry, notes });
      }
      showToast('Notes saved successfully!', 'success');
    } catch (error) {
      console.error('Failed to save notes:', error);
      showToast('Failed to save notes', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Loader />
      </div>
    );
  }

  if (!entry) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-12">
          <p className="text-gray-500">Journal entry not found.</p>
          <button
            onClick={() => navigate('/journal')}
            className="mt-4 text-indigo-600 hover:text-indigo-700 font-medium"
          >
            Back to Journal
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button
        onClick={() => navigate('/journal')}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        <span className="font-medium">Back to Journal</span>
      </button>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          {entry.date.toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </h1>
        <div className="flex flex-wrap items-center gap-4 mt-3">
          <span className={`text-2xl font-bold ${entry.totalPnl >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            ₹{entry.totalPnl.toFixed(2)}
          </span>
          <span className="text-gray-500">•</span>
          <span className="text-gray-600">{entry.totalTrades} trades</span>
          <span className="text-gray-500">•</span>
          <span className="text-green-600">{entry.winningTrades} wins</span>
          <span className="text-gray-500">•</span>
          <span className="text-red-600">{entry.losingTrades} losses</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Trade Details</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Symbol</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Qty</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Buy Price</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sell Price</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">P&L</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Net P&L</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {entry.trades.map((trade, index) => (
                    <motion.tr
                      key={trade.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="hover:bg-gray-50"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="font-medium text-gray-900">{trade.symbol}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                          trade.tradeType === 'INTRADAY' 
                            ? 'bg-blue-50 text-blue-700' 
                            : 'bg-purple-50 text-purple-700'
                        }`}>
                          {trade.tradeType}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{trade.quantity}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">₹{trade.buyPrice.toFixed(2)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">₹{trade.sellPrice.toFixed(2)}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`text-sm font-medium ${trade.pnl >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          ₹{trade.pnl.toFixed(2)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-1">
                          {trade.netPnl >= 0 ? (
                            <TrendingUp className="w-4 h-4 text-green-600" />
                          ) : (
                            <TrendingDown className="w-4 h-4 text-red-600" />
                          )}
                          <span className={`text-sm font-semibold ${trade.netPnl >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            ₹{trade.netPnl.toFixed(2)}
                          </span>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sticky top-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Daily Notes</h2>
              <Save className="w-5 h-5 text-gray-400" />
            </div>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add your observations, mistakes, learnings, and insights from today's trades..."
              className="w-full h-64 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
            />
            <button
              onClick={handleSaveNotes}
              disabled={saving}
              className="w-full mt-4 bg-indigo-600 text-white py-3 rounded-lg font-medium hover:bg-indigo-700 transition-colors disabled:bg-indigo-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Save className="w-5 h-5" />
              {saving ? 'Saving...' : 'Save Notes'}
            </button>
            
            <div className="mt-6 pt-6 border-t border-gray-200 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Total Trades</span>
                <span className="font-semibold text-gray-900">{entry.totalTrades}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Winning Trades</span>
                <span className="font-semibold text-green-600">{entry.winningTrades}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Losing Trades</span>
                <span className="font-semibold text-red-600">{entry.losingTrades}</span>
              </div>
              <div className="flex justify-between items-center pt-3 border-t border-gray-200">
                <span className="text-sm font-medium text-gray-900">Net P&L</span>
                <span className={`font-bold ${entry.totalPnl >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  ₹{entry.totalPnl.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JournalEntryDetailPage;