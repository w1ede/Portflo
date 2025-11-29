/**
 * Finance API Client für Aktienpreise
 *
 * Verwendet Yahoo Finance API (kostenlos, keine API-Keys erforderlich)
 * Alternative APIs: Finnhub, Alpha Vantage, Polygon.io
 */

export interface StockQuote {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  currency: string;
  marketTime?: string;
}

export interface HistoricalPrice {
  timestamp: number;
  price: number;
  volume?: number;
}

/**
 * Hole aktuellen Aktienpreis von Yahoo Finance
 */
export const getStockPrice = async (symbol: string): Promise<number | null> => {
  try {
    // Yahoo Finance API (inoffiziell, aber funktioniert)
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?interval=1d&range=1d`;

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    if (data.chart?.result?.[0]?.meta?.regularMarketPrice) {
      return data.chart.result[0].meta.regularMarketPrice;
    }

    // Fallback: Versuche andere Felder
    if (data.chart?.result?.[0]?.indicators?.quote?.[0]?.close?.[0]) {
      return data.chart.result[0].indicators.quote[0].close[0];
    }

    return null;
  } catch (error) {
    console.error(`Error fetching price for ${symbol}:`, error);
    return null;
  }
};

/**
 * Hole vollständige Quote-Informationen
 */
export const getStockQuote = async (symbol: string): Promise<StockQuote | null> => {
  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?interval=1d&range=1d`;

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    const result = data.chart?.result?.[0];

    if (!result) {
      return null;
    }

    const meta = result.meta || {};
    const regularMarketPrice = meta.regularMarketPrice || meta.previousClose || 0;
    const previousClose = meta.previousClose || regularMarketPrice;
    const change = regularMarketPrice - previousClose;
    const changePercent = previousClose > 0 ? (change / previousClose) * 100 : 0;

    return {
      symbol: meta.symbol || symbol,
      name: meta.longName || meta.shortName || symbol,
      price: regularMarketPrice,
      change,
      changePercent,
      currency: meta.currency || "USD",
      marketTime: meta.regularMarketTime,
    };
  } catch (error) {
    console.error(`Error fetching quote for ${symbol}:`, error);
    return null;
  }
};

/**
 * Hole historische Preise für Charts
 */
export const getHistoricalPrices = async (
  symbol: string,
  range: "1d" | "5d" | "1mo" | "3mo" | "6mo" | "1y" | "2y" | "5y" | "10y" | "ytd" | "max" = "1mo"
): Promise<HistoricalPrice[]> => {
  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?interval=1d&range=${range}`;

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    const result = data.chart?.result?.[0];

    if (!result) {
      return [];
    }

    const timestamps = result.timestamp || [];
    const closes = result.indicators?.quote?.[0]?.close || [];
    const volumes = result.indicators?.quote?.[0]?.volume || [];

    return timestamps
      .map((timestamp: number, index: number) => ({
        timestamp: timestamp * 1000, // Convert to milliseconds
        price: closes[index] || 0,
        volume: volumes[index],
      }))
      .filter((item: HistoricalPrice) => item.price > 0);
  } catch (error) {
    console.error(`Error fetching historical prices for ${symbol}:`, error);
    return [];
  }
};

/**
 * Hole Preise für mehrere Symbole gleichzeitig
 */
export const getMultipleStockPrices = async (symbols: string[]): Promise<Map<string, number>> => {
  const prices = new Map<string, number>();

  // Yahoo Finance unterstützt keine Batch-Requests, daher sequenziell
  // Für bessere Performance könnte man Promise.all mit limitierter Concurrency verwenden
  const promises = symbols.map(async (symbol) => {
    const price = await getStockPrice(symbol);
    if (price !== null) {
      prices.set(symbol, price);
    }
  });

  await Promise.all(promises);
  return prices;
};

/**
 * Hole Quotes für mehrere Symbole gleichzeitig
 */
export const getMultipleStockQuotes = async (symbols: string[]): Promise<Map<string, StockQuote>> => {
  const quotes = new Map<string, StockQuote>();

  const promises = symbols.map(async (symbol) => {
    const quote = await getStockQuote(symbol);
    if (quote) {
      quotes.set(symbol, quote);
    }
  });

  await Promise.all(promises);
  return quotes;
};

/**
 * Konvertiere Range-String zu Chart-Range
 */
export const getChartRange = (
  range: "1T" | "1W" | "1M" | "1J" | "MAX"
): "1d" | "5d" | "1mo" | "3mo" | "6mo" | "1y" | "2y" | "5y" | "10y" | "ytd" | "max" => {
  switch (range) {
    case "1T":
      return "1d";
    case "1W":
      return "5d";
    case "1M":
      return "1mo";
    case "1J":
      return "1y";
    case "MAX":
      return "max";
    default:
      return "1mo";
  }
};
