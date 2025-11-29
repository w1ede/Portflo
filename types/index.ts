/**
 * TypeScript Interfaces für Portflo
 */

export interface DividendEvent {
  id: string;
  symbol: string;
  amount: number;
  date: string;
  currency: string;
}

export interface Holding {
  id: string;
  symbol: string;
  name: string;
  quantity: number;
  averagePrice: number;
  currentPrice: number;
  totalValue: number;
  gainLoss: number;
  gainLossPercent: number;
  dividends: DividendEvent[];
}

export interface Portfolio {
  id: string;
  userId: string;
  name: string;
  holdings: Holding[];
  totalValue: number;
  totalGainLoss: number;
  totalGainLossPercent: number;
}

export interface NewsItem {
  id: string;
  symbol: string;
  title: string;
  summary: string;
  source: string;
  publishedAt: string;
  url?: string;
}

export interface PriceData {
  timestamp: number;
  price: number;
}

export interface User {
  id: string;
  email: string;
  name?: string;
}

