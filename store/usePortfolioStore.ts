/**
 * Zustand Store für Portfolio-Daten
 */

import { create } from 'zustand';
import { Portfolio, Holding } from '@/types';
import { mockPortfolio } from '@/data/mockData';
import { portfolioService } from '@/lib/supabaseDatabase';
import { updatePortfolioPrices } from '@/lib/priceUpdater';

interface PortfolioState {
  portfolio: Portfolio | null;
  selectedHolding: Holding | null;
  isLoading: boolean;
  setPortfolio: (portfolio: Portfolio) => void;
  setSelectedHolding: (holding: Holding | null) => void;
  loadPortfolio: () => Promise<void>;
  refreshPortfolio: () => Promise<void>;
}

export const usePortfolioStore = create<PortfolioState>((set, get) => ({
  portfolio: null,
  selectedHolding: null,
  isLoading: false,
  setPortfolio: (portfolio) => set({ portfolio }),
  setSelectedHolding: (holding) => set({ selectedHolding: holding }),
  loadPortfolio: async () => {
    set({ isLoading: true });
    try {
      // Prüfe ob Supabase konfiguriert ist
      const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
      const isSupabaseConfigured = supabaseUrl && !supabaseUrl.includes('placeholder');

      if (isSupabaseConfigured) {
        const portfolios = await portfolioService.getPortfolios();
        if (portfolios.length > 0) {
          set({ portfolio: portfolios[0] });
        } else {
          // Kein Portfolio vorhanden - setze auf null (wird beim ersten Add erstellt)
          set({ portfolio: null });
        }
      } else {
        // Ohne Supabase: Verwende Mock-Daten
        set({ portfolio: mockPortfolio });
      }
    } catch (error) {
      console.error('Error loading portfolio:', error);
      // Bei Fehler: Prüfe ob Supabase konfiguriert ist
      const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
      const isSupabaseConfigured = supabaseUrl && !supabaseUrl.includes('placeholder');
      
      if (!isSupabaseConfigured) {
        // Nur Mock-Daten verwenden wenn Supabase nicht konfiguriert ist
        set({ portfolio: mockPortfolio });
      } else {
        // Bei Supabase-Fehler: null setzen
        set({ portfolio: null });
      }
    } finally {
      set({ isLoading: false });
    }
  },
  refreshPortfolio: async () => {
    const currentPortfolio = get().portfolio;
    if (!currentPortfolio) return;

    // Prüfe ob es eine gültige UUID ist (Mock-Daten haben IDs wie "1", "2", etc.)
    const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(currentPortfolio.id);
    
    if (!isUUID) {
      // Es ist ein Mock-Portfolio, lade einfach alle Portfolios neu
      await get().loadPortfolio();
      return;
    }

    try {
      // Aktualisiere Preise und lade dann Portfolio neu
      const updatedPortfolio = await updatePortfolioPrices(currentPortfolio);
      if (updatedPortfolio) {
        set({ portfolio: updatedPortfolio });
      } else {
        // Fallback: Lade ohne Preis-Update
        const portfolio = await portfolioService.getPortfolio(currentPortfolio.id);
        if (portfolio) {
          set({ portfolio });
        }
      }
    } catch (error) {
      console.error('Error refreshing portfolio:', error);
      // Bei Fehler, lade alle Portfolios neu
      await get().loadPortfolio();
    }
  },
}));

