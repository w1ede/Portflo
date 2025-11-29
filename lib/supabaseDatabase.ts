/**
 * Supabase Database Funktionen für Portflo
 */

import { supabase } from './supabase';
import { Holding, Portfolio, DividendEvent } from '@/types';

// Portfolio Funktionen
export const portfolioService = {
  // Erstelle ein neues Portfolio für den aktuellen User
  async createPortfolio(name: string = 'Hauptportfolio'): Promise<Portfolio | null> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data, error } = await supabase
      .from('portfolios')
      .insert({
        user_id: user.id,
        name,
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating portfolio:', error);
      return null;
    }

    return {
      id: data.id,
      userId: data.user_id,
      name: data.name,
      holdings: [],
      totalValue: 0,
      totalGainLoss: 0,
      totalGainLossPercent: 0,
    };
  },

  // Lade alle Portfolios des aktuellen Users
  async getPortfolios(): Promise<Portfolio[]> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];

    const { data, error } = await supabase
      .from('portfolios')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching portfolios:', error);
      return [];
    }

    // Lade Holdings für jedes Portfolio
    const portfoliosWithHoldings = await Promise.all(
      data.map(async (portfolio) => {
        const holdings = await holdingService.getHoldingsByPortfolio(portfolio.id);
        return {
          id: portfolio.id,
          userId: portfolio.user_id,
          name: portfolio.name,
          holdings,
          totalValue: holdings.reduce((sum, h) => sum + h.totalValue, 0),
          totalGainLoss: holdings.reduce((sum, h) => sum + h.gainLoss, 0),
          totalGainLossPercent: 0, // Wird berechnet
        };
      })
    );

    // Berechne totalGainLossPercent für jedes Portfolio
    return portfoliosWithHoldings.map((p) => {
      const totalCost = p.holdings.reduce((sum, h) => sum + h.averagePrice * h.quantity, 0);
      const totalGainLoss = p.totalGainLoss;
      return {
        ...p,
        totalGainLossPercent: totalCost > 0 ? (totalGainLoss / totalCost) * 100 : 0,
      };
    });
  },

  // Lade ein Portfolio mit allen Holdings
  async getPortfolio(portfolioId: string): Promise<Portfolio | null> {
    // Prüfe ob es eine gültige UUID ist
    const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(portfolioId);
    if (!isUUID) {
      console.warn('Invalid UUID for portfolio ID:', portfolioId);
      return null;
    }

    const { data, error } = await supabase
      .from('portfolios')
      .select('*')
      .eq('id', portfolioId)
      .single();

    if (error) {
      console.error('Error fetching portfolio:', error);
      return null;
    }

    const holdings = await holdingService.getHoldingsByPortfolio(portfolioId);

    const totalValue = holdings.reduce((sum, h) => sum + h.totalValue, 0);
    const totalGainLoss = holdings.reduce((sum, h) => sum + h.gainLoss, 0);
    const totalCost = holdings.reduce((sum, h) => sum + h.averagePrice * h.quantity, 0);
    const totalGainLossPercent = totalCost > 0 ? (totalGainLoss / totalCost) * 100 : 0;

    return {
      id: data.id,
      userId: data.user_id,
      name: data.name,
      holdings,
      totalValue,
      totalGainLoss,
      totalGainLossPercent,
    };
  },
};

// Holding Funktionen
export const holdingService = {
  // Erstelle ein neues Holding
  async createHolding(
    portfolioId: string,
    symbol: string,
    name: string,
    quantity: number,
    averagePrice: number
  ): Promise<Holding | null> {
    const { data, error } = await supabase
      .from('holdings')
      .insert({
        portfolio_id: portfolioId,
        symbol: symbol.toUpperCase(),
        name,
        quantity,
        average_price: averagePrice,
        current_price: averagePrice, // Initial gleich dem Durchschnittspreis
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating holding:', error);
      return null;
    }

    return this.mapToHolding(data);
  },

  // Lade alle Holdings eines Portfolios
  async getHoldingsByPortfolio(portfolioId: string): Promise<Holding[]> {
    const { data, error } = await supabase
      .from('holdings')
      .select('*')
      .eq('portfolio_id', portfolioId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching holdings:', error);
      return [];
    }

    // Lade Dividenden für jedes Holding
    const holdingsWithDividends = await Promise.all(
      data.map(async (holding) => {
        const dividends = await dividendService.getDividendsByHolding(holding.id);
        return {
          ...this.mapToHolding(holding),
          dividends,
        };
      })
    );

    return holdingsWithDividends;
  },

  // Aktualisiere ein Holding
  async updateHolding(
    holdingId: string,
    updates: {
      quantity?: number;
      averagePrice?: number;
      currentPrice?: number;
    }
  ): Promise<Holding | null> {
    const updateData: any = {};
    if (updates.quantity !== undefined) updateData.quantity = updates.quantity;
    if (updates.averagePrice !== undefined) updateData.average_price = updates.averagePrice;
    if (updates.currentPrice !== undefined) updateData.current_price = updates.currentPrice;

    const { data, error } = await supabase
      .from('holdings')
      .update(updateData)
      .eq('id', holdingId)
      .select()
      .single();

    if (error) {
      console.error('Error updating holding:', error);
      return null;
    }

    const dividends = await dividendService.getDividendsByHolding(holdingId);
    return {
      ...this.mapToHolding(data),
      dividends,
    };
  },

  // Aktualisiere Preise für alle Holdings eines Portfolios
  async updatePricesForPortfolio(portfolioId: string, prices: Map<string, number>): Promise<void> {
    if (prices.size === 0) return;

    // Hole alle Holdings des Portfolios
    const holdings = await this.getHoldingsByPortfolio(portfolioId);

    // Aktualisiere Preise für jedes Holding
    const updatePromises = holdings.map(async (holding) => {
      const newPrice = prices.get(holding.symbol);
      if (newPrice && newPrice > 0) {
        await this.updateHolding(holding.id, { currentPrice: newPrice });
      }
    });

    await Promise.all(updatePromises);
  },

  // Lösche ein Holding
  async deleteHolding(holdingId: string): Promise<boolean> {
    const { error } = await supabase
      .from('holdings')
      .delete()
      .eq('id', holdingId);

    if (error) {
      console.error('Error deleting holding:', error);
      return false;
    }

    return true;
  },

  // Mappe Datenbank-Format zu Holding-Interface
  mapToHolding(data: any): Holding {
    const currentPrice = data.current_price || data.average_price;
    const totalValue = data.quantity * currentPrice;
    const gainLoss = totalValue - (data.quantity * data.average_price);
    const gainLossPercent = data.average_price > 0
      ? (gainLoss / (data.quantity * data.average_price)) * 100
      : 0;

    return {
      id: data.id,
      symbol: data.symbol,
      name: data.name,
      quantity: data.quantity,
      averagePrice: data.average_price,
      currentPrice,
      totalValue,
      gainLoss,
      gainLossPercent,
      dividends: [], // Wird separat geladen
    };
  },
};

// Dividenden Funktionen
export const dividendService = {
  // Erstelle eine neue Dividende
  async createDividend(
    holdingId: string,
    amount: number,
    date: string,
    currency: string = 'EUR'
  ): Promise<DividendEvent | null> {
    const { data, error } = await supabase
      .from('dividends')
      .insert({
        holding_id: holdingId,
        amount,
        date,
        currency,
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating dividend:', error);
      return null;
    }

    return {
      id: data.id,
      symbol: '', // Wird vom Holding geholt
      amount: data.amount,
      date: data.date,
      currency: data.currency,
    };
  },

  // Lade alle Dividenden eines Holdings
  async getDividendsByHolding(holdingId: string): Promise<DividendEvent[]> {
    const { data, error } = await supabase
      .from('dividends')
      .select('*')
      .eq('holding_id', holdingId)
      .order('date', { ascending: false });

    if (error) {
      console.error('Error fetching dividends:', error);
      return [];
    }

    // Hole Symbol vom Holding
    const { data: holding } = await supabase
      .from('holdings')
      .select('symbol')
      .eq('id', holdingId)
      .single();

    return data.map((d) => ({
      id: d.id,
      symbol: holding?.symbol || '',
      amount: d.amount,
      date: d.date,
      currency: d.currency,
    }));
  },

  // Lösche eine Dividende
  async deleteDividend(dividendId: string): Promise<boolean> {
    const { error } = await supabase
      .from('dividends')
      .delete()
      .eq('id', dividendId);

    if (error) {
      console.error('Error deleting dividend:', error);
      return false;
    }

    return true;
  },
};

