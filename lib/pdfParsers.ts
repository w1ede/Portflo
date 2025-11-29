/**
 * PDF Parser für verschiedene Broker
 * 
 * Unterstützt:
 * - Trade Republic
 * - Scalable Capital
 * - Comdirect
 */

import { Holding } from '@/types';

export interface ParsedHolding {
  symbol: string;
  name: string;
  quantity: number;
  averagePrice: number;
  currency?: string;
}

/**
 * Trade Republic PDF Parser
 * 
 * Trade Republic PDFs enthalten typischerweise:
 * - ISIN, Name, Stück, Kurs, Wert
 */
export const parseTradeRepublicPDF = (text: string): ParsedHolding[] => {
  const holdings: ParsedHolding[] = [];
  
  // Pattern für Trade Republic (beispielhaft - muss an echte PDFs angepasst werden)
  // Typisches Format: "ISIN | Name | Stück | Kurs | Wert"
  const lines = text.split('\n');
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    // Suche nach Aktien-Zeilen (enthält typischerweise Stückzahl und Kurs)
    // Pattern: Name, dann Zahlen für Stück, Kurs, Wert
    const stockPattern = /([A-Z]{2,5})\s+([A-Za-z\s&.,-]+?)\s+(\d+[,.]?\d*)\s+(\d+[,.]?\d*)\s+EUR\s+(\d+[,.]?\d*)/;
    const match = line.match(stockPattern);
    
    if (match) {
      const symbol = match[1];
      const name = match[2].trim();
      const quantity = parseFloat(match[3].replace(',', '.'));
      const price = parseFloat(match[4].replace(',', '.'));
      
      if (symbol && name && quantity > 0 && price > 0) {
        holdings.push({
          symbol,
          name,
          quantity,
          averagePrice: price,
          currency: 'EUR',
        });
      }
    }
  }
  
  return holdings;
};

/**
 * Scalable Capital PDF Parser
 * 
 * Scalable Capital PDFs enthalten typischerweise:
 * - Wertpapier, Stück, Kurs, Kurswert
 */
export const parseScalableCapitalPDF = (text: string): ParsedHolding[] => {
  const holdings: ParsedHolding[] = [];
  
  const lines = text.split('\n');
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    // Pattern für Scalable Capital
    // Format kann variieren, typisch: "Name (ISIN) | Stück | Kurs | Kurswert"
    const stockPattern = /([A-Z]{2,5})\s+([A-Za-z\s&.,-]+?)\s+(\d+[,.]?\d*)\s+(\d+[,.]?\d*)\s+EUR/;
    const match = line.match(stockPattern);
    
    if (match) {
      const symbol = match[1];
      const name = match[2].trim();
      const quantity = parseFloat(match[3].replace(',', '.'));
      const totalValue = parseFloat(match[4].replace(',', '.'));
      const averagePrice = quantity > 0 ? totalValue / quantity : 0;
      
      if (symbol && name && quantity > 0 && averagePrice > 0) {
        holdings.push({
          symbol,
          name,
          quantity,
          averagePrice,
          currency: 'EUR',
        });
      }
    }
  }
  
  return holdings;
};

/**
 * Comdirect PDF Parser
 * 
 * Comdirect PDFs enthalten typischerweise:
 * - Wertpapierbezeichnung, Stück, Kurs, Kurswert
 */
export const parseComdirectPDF = (text: string): ParsedHolding[] => {
  const holdings: ParsedHolding[] = [];
  
  const lines = text.split('\n');
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    // Pattern für Comdirect
    // Format: "Name | ISIN | Stück | Kurs | Kurswert"
    const stockPattern = /([A-Za-z\s&.,-]+?)\s+([A-Z]{2}[A-Z0-9]{9,11})\s+(\d+[,.]?\d*)\s+(\d+[,.]?\d*)\s+EUR\s+(\d+[,.]?\d*)/;
    const match = line.match(stockPattern);
    
    if (match) {
      const name = match[1].trim();
      const isin = match[2];
      // Versuche Symbol aus Name zu extrahieren oder verwende ISIN
      const symbolMatch = name.match(/\b([A-Z]{2,5})\b/);
      const symbol = symbolMatch ? symbolMatch[1] : isin.substring(0, 4);
      
      const quantity = parseFloat(match[3].replace(',', '.'));
      const price = parseFloat(match[4].replace(',', '.'));
      
      if (symbol && name && quantity > 0 && price > 0) {
        holdings.push({
          symbol,
          name,
          quantity,
          averagePrice: price,
          currency: 'EUR',
        });
      }
    }
  }
  
  return holdings;
};

/**
 * Automatische Broker-Erkennung basierend auf PDF-Text
 */
export const detectBroker = (text: string): 'trade-republic' | 'scalable' | 'comdirect' | 'unknown' => {
  const lowerText = text.toLowerCase();
  
  if (lowerText.includes('trade republic') || lowerText.includes('traderepublic')) {
    return 'trade-republic';
  }
  
  if (lowerText.includes('scalable capital') || lowerText.includes('scalable')) {
    return 'scalable';
  }
  
  if (lowerText.includes('comdirect') || lowerText.includes('comdirect bank')) {
    return 'comdirect';
  }
  
  return 'unknown';
};

/**
 * Haupt-Parser-Funktion
 */
export const parsePDF = (text: string, broker?: 'trade-republic' | 'scalable' | 'comdirect' | 'auto'): ParsedHolding[] => {
  const detectedBroker = broker === 'auto' || !broker ? detectBroker(text) : broker;
  
  switch (detectedBroker) {
    case 'trade-republic':
      return parseTradeRepublicPDF(text);
    case 'scalable':
      return parseScalableCapitalPDF(text);
    case 'comdirect':
      return parseComdirectPDF(text);
    default:
      // Versuche alle Parser
      const tradeRepublic = parseTradeRepublicPDF(text);
      if (tradeRepublic.length > 0) return tradeRepublic;
      
      const scalable = parseScalableCapitalPDF(text);
      if (scalable.length > 0) return scalable;
      
      const comdirect = parseComdirectPDF(text);
      if (comdirect.length > 0) return comdirect;
      
      return [];
  }
};

/**
 * Manueller Parser für einfache CSV/Text-Formate
 * Format: Symbol,Name,Quantity,Price
 */
export const parseCSVFormat = (text: string): ParsedHolding[] => {
  const holdings: ParsedHolding[] = [];
  const lines = text.split('\n');
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line || line.startsWith('#')) continue;
    
    const parts = line.split(',').map(p => p.trim());
    if (parts.length >= 4) {
      const symbol = parts[0];
      const name = parts[1];
      const quantity = parseFloat(parts[2]);
      const price = parseFloat(parts[3]);
      
      if (symbol && name && quantity > 0 && price > 0) {
        holdings.push({
          symbol,
          name,
          quantity,
          averagePrice: price,
          currency: 'EUR',
        });
      }
    }
  }
  
  return holdings;
};

