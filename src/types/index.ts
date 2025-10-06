export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
}

export interface Trade {
  id: string;
  symbol: string;
  tradedOn: Date;
  quantity: number;
  buyPrice: number;
  sellPrice: number;
  pnl: number;
  charges: number;
  netPnl: number;
  tradeType: 'INTRADAY' | 'DELIVERY';
}

export interface JournalEntry {
  id: string;
  date: Date;
  trades: Trade[];
  totalPnl: number;
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  notes: string;
}

export interface DashboardMetrics {
  totalPnl: number;
  winRate: number;
  totalTrades: number;
  bestDay: number;
  worstDay: number;
  avgWin: number;
  avgLoss: number;
}
