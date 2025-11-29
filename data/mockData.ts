/**
 * Mock-Daten für Portflo
 */

import { DividendEvent, Holding, NewsItem, Portfolio, PriceData } from '@/types';

export const mockHoldings: Holding[] = [
  {
    id: '1',
    symbol: 'AAPL',
    name: 'Apple Inc.',
    quantity: 10,
    averagePrice: 150.00,
    currentPrice: 175.50,
    totalValue: 1755.00,
    gainLoss: 255.00,
    gainLossPercent: 17.0,
    dividends: [
      {
        id: 'd1',
        symbol: 'AAPL',
        amount: 0.24,
        date: '2024-02-15',
        currency: 'USD',
      },
      {
        id: 'd2',
        symbol: 'AAPL',
        amount: 0.24,
        date: '2024-05-15',
        currency: 'USD',
      },
    ],
  },
  {
    id: '2',
    symbol: 'MSFT',
    name: 'Microsoft Corporation',
    quantity: 5,
    averagePrice: 300.00,
    currentPrice: 420.75,
    totalValue: 2103.75,
    gainLoss: 603.75,
    gainLossPercent: 40.25,
    dividends: [
      {
        id: 'd3',
        symbol: 'MSFT',
        amount: 0.75,
        date: '2024-03-14',
        currency: 'USD',
      },
    ],
  },
  {
    id: '3',
    symbol: 'TSLA',
    name: 'Tesla, Inc.',
    quantity: 20,
    averagePrice: 200.00,
    currentPrice: 180.25,
    totalValue: 3605.00,
    gainLoss: -395.00,
    gainLossPercent: -9.88,
    dividends: [],
  },
  {
    id: '4',
    symbol: 'V',
    name: 'Visa Inc.',
    quantity: 15,
    averagePrice: 220.00,
    currentPrice: 275.80,
    totalValue: 4137.00,
    gainLoss: 837.00,
    gainLossPercent: 25.36,
    dividends: [
      {
        id: 'd4',
        symbol: 'V',
        amount: 0.52,
        date: '2024-03-08',
        currency: 'USD',
      },
      {
        id: 'd5',
        symbol: 'V',
        amount: 0.52,
        date: '2024-06-07',
        currency: 'USD',
      },
    ],
  },
];

export const mockPortfolio: Portfolio = {
  id: '1',
  userId: 'user1',
  name: 'Hauptportfolio',
  holdings: mockHoldings,
  totalValue: 11600.75,
  totalGainLoss: 1300.75,
  totalGainLossPercent: 12.63,
};

export const mockNews: NewsItem[] = [
  {
    id: 'n1',
    symbol: 'AAPL',
    title: 'Apple kündigt neue iPhone-Modelle an',
    summary: 'Apple hat heute seine neueste iPhone-Generation vorgestellt, die verbesserte KI-Funktionen und eine längere Batterielaufzeit bietet.',
    source: 'FinanzNachrichten',
    publishedAt: '2024-01-15T10:30:00Z',
  },
  {
    id: 'n2',
    symbol: 'MSFT',
    title: 'Microsoft verzeichnet starkes Cloud-Wachstum',
    summary: 'Microsoft Azure zeigt weiterhin starkes Wachstum im vierten Quartal, was die Aktie auf ein neues Allzeithoch treibt.',
    source: 'TechFinance',
    publishedAt: '2024-01-14T14:20:00Z',
  },
  {
    id: 'n3',
    symbol: 'TSLA',
    title: 'Tesla startet Produktion neuer Modelle',
    summary: 'Tesla hat die Produktion seiner neuen Fahrzeugmodelle in der Gigafactory Berlin aufgenommen.',
    source: 'AutoNews',
    publishedAt: '2024-01-13T09:15:00Z',
  },
  {
    id: 'n4',
    symbol: 'V',
    title: 'Visa erweitert Partnerschaften in Europa',
    summary: 'Visa kündigt neue Partnerschaften mit führenden europäischen Banken an, um digitale Zahlungen zu fördern.',
    source: 'BankingNews',
    publishedAt: '2024-01-12T16:45:00Z',
  },
];

// Mock-Preis-Daten für Charts (1 Tag, 1 Woche, 1 Monat, 1 Jahr)
export const mockPriceData: Record<string, PriceData[]> = {
  '1D': [
    { timestamp: Date.now() - 86400000, price: 170.0 },
    { timestamp: Date.now() - 7200000, price: 172.5 },
    { timestamp: Date.now() - 3600000, price: 174.0 },
    { timestamp: Date.now(), price: 175.5 },
  ],
  '1W': [
    { timestamp: Date.now() - 604800000, price: 168.0 },
    { timestamp: Date.now() - 518400000, price: 170.5 },
    { timestamp: Date.now() - 432000000, price: 172.0 },
    { timestamp: Date.now() - 345600000, price: 173.5 },
    { timestamp: Date.now() - 259200000, price: 174.0 },
    { timestamp: Date.now() - 172800000, price: 175.0 },
    { timestamp: Date.now() - 86400000, price: 174.5 },
    { timestamp: Date.now(), price: 175.5 },
  ],
  '1M': Array.from({ length: 30 }, (_, i) => ({
    timestamp: Date.now() - (30 - i) * 86400000,
    price: 150 + Math.random() * 30 + i * 0.5,
  })),
  '1Y': Array.from({ length: 52 }, (_, i) => ({
    timestamp: Date.now() - (52 - i) * 604800000,
    price: 140 + Math.random() * 40 + i * 0.3,
  })),
  MAX: Array.from({ length: 100 }, (_, i) => ({
    timestamp: Date.now() - (100 - i) * 604800000,
    price: 120 + Math.random() * 60 + i * 0.2,
  })),
};

// Dividenden diese Woche
export const getDividendsThisWeek = (): DividendEvent[] => {
  const today = new Date();
  const weekStart = new Date(today);
  weekStart.setDate(today.getDate() - today.getDay());
  
  return mockHoldings
    .flatMap(h => h.dividends)
    .filter(d => {
      const divDate = new Date(d.date);
      return divDate >= weekStart && divDate <= today;
    });
};

