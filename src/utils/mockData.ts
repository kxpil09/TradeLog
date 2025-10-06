import { faker } from '@faker-js/faker';
import { Trade, JournalEntry, DashboardMetrics } from '../types';

const symbols = ['RELIANCE', 'TCS', 'INFY', 'HDFC', 'ICICIBANK', 'SBIN', 'BHARTIARTL', 'ITC', 'KOTAKBANK', 'HDFCBANK'];

export const generateMockTrade = (date: Date): Trade => {
  const symbol = symbols[Math.floor(Math.random() * symbols.length)];
  const quantity = faker.number.int({ min: 1, max: 100 });
  const buyPrice = parseFloat(faker.finance.amount({ min: 100, max: 3000, dec: 2 }));
  const sellPrice = buyPrice + parseFloat(faker.finance.amount({ min: -50, max: 100, dec: 2 }));
  const pnl = (sellPrice - buyPrice) * quantity;
  const charges = parseFloat(faker.finance.amount({ min: 5, max: 50, dec: 2 }));
  
  return {
    id: faker.string.uuid(),
    symbol,
    tradedOn: date,
    quantity,
    buyPrice,
    sellPrice,
    pnl,
    charges,
    netPnl: pnl - charges,
    tradeType: Math.random() > 0.5 ? 'INTRADAY' : 'DELIVERY',
  };
};

export const generateMockJournalEntries = (days: number = 30): JournalEntry[] => {
  const entries: JournalEntry[] = [];
  const today = new Date();
  
  for (let i = 0; i < days; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    
    if (date.getDay() === 0 || date.getDay() === 6) continue;
    
    const numTrades = faker.number.int({ min: 2, max: 8 });
    const trades = Array.from({ length: numTrades }, () => generateMockTrade(date));
    
    const totalPnl = trades.reduce((sum, trade) => sum + trade.netPnl, 0);
    const winningTrades = trades.filter(t => t.netPnl > 0).length;
    const losingTrades = trades.filter(t => t.netPnl < 0).length;
    
    entries.push({
      id: faker.string.uuid(),
      date,
      trades,
      totalPnl,
      totalTrades: numTrades,
      winningTrades,
      losingTrades,
      notes: i % 3 === 0 ? faker.lorem.paragraph() : '',
    });
  }
  
  return entries.sort((a, b) => b.date.getTime() - a.date.getTime());
};

export const calculateDashboardMetrics = (entries: JournalEntry[]): DashboardMetrics => {
  const totalPnl = entries.reduce((sum, entry) => sum + entry.totalPnl, 0);
  const totalTrades = entries.reduce((sum, entry) => sum + entry.totalTrades, 0);
  const totalWins = entries.reduce((sum, entry) => sum + entry.winningTrades, 0);
  
  const allTrades = entries.flatMap(e => e.trades);
  const winningTrades = allTrades.filter(t => t.netPnl > 0);
  const losingTrades = allTrades.filter(t => t.netPnl < 0);
  
  const avgWin = winningTrades.length > 0 
    ? winningTrades.reduce((sum, t) => sum + t.netPnl, 0) / winningTrades.length 
    : 0;
  const avgLoss = losingTrades.length > 0 
    ? losingTrades.reduce((sum, t) => sum + t.netPnl, 0) / losingTrades.length 
    : 0;
  
  const dailyPnls = entries.map(e => e.totalPnl);
  const bestDay = Math.max(...dailyPnls, 0);
  const worstDay = Math.min(...dailyPnls, 0);
  
  return {
    totalPnl,
    winRate: totalTrades > 0 ? (totalWins / totalTrades) * 100 : 0,
    totalTrades,
    bestDay,
    worstDay,
    avgWin,
    avgLoss,
  };
};
