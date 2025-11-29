/**
 * Preis-Updater Service
 * 
 * Verwaltet automatische Preis-Updates für Holdings
 */

import { getMultipleStockPrices, getStockQuote } from './financeApi';
import { holdingService, portfolioService } from './supabaseDatabase';
import { Portfolio } from '@/types';

/**
 * Aktualisiere Preise für alle Holdings eines Portfolios
 */
export const updatePortfolioPrices = async (portfolio: Portfolio): Promise<Portfolio | null> => {
  try {
    // Sammle alle Symbole
    const symbols = portfolio.holdings.map(h => h.symbol);
    
    if (symbols.length === 0) {
      return portfolio;
    }

    // Hole aktuelle Preise
    const prices = await getMultipleStockPrices(symbols);

    if (prices.size === 0) {
      console.warn('No prices fetched');
      return portfolio;
    }

    // Aktualisiere Preise in der Datenbank
    await holdingService.updatePricesForPortfolio(portfolio.id, prices);

    // Lade Portfolio neu
    const updatedPortfolio = await portfolioService.getPortfolio(portfolio.id);
    return updatedPortfolio;
  } catch (error) {
    console.error('Error updating portfolio prices:', error);
    return null;
  }
};

/**
 * Aktualisiere Preise für ein einzelnes Holding
 */
export const updateHoldingPrice = async (holdingId: string, symbol: string): Promise<number | null> => {
  try {
    const price = await getStockQuote(symbol);
    if (!price) {
      return null;
    }

    await holdingService.updateHolding(holdingId, {
      currentPrice: price.price,
    });

    return price.price;
  } catch (error) {
    console.error(`Error updating price for ${symbol}:`, error);
    return null;
  }
};

/**
 * Aktualisiere alle Portfolios eines Users
 */
export const updateAllPortfolios = async (): Promise<void> => {
  try {
    const portfolios = await portfolioService.getPortfolios();
    
    for (const portfolio of portfolios) {
      await updatePortfolioPrices(portfolio);
    }
  } catch (error) {
    console.error('Error updating all portfolios:', error);
  }
};

