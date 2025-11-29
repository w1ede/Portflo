-- Portflo Supabase Datenbank-Schema
-- Führe diese SQL-Befehle in der Supabase SQL Editor aus

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Portfolios Tabelle
CREATE TABLE IF NOT EXISTS portfolios (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL DEFAULT 'Hauptportfolio',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- Holdings Tabelle
CREATE TABLE IF NOT EXISTS holdings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  portfolio_id UUID REFERENCES portfolios(id) ON DELETE CASCADE NOT NULL,
  symbol TEXT NOT NULL,
  name TEXT NOT NULL,
  quantity DECIMAL(10, 2) NOT NULL CHECK (quantity > 0),
  average_price DECIMAL(10, 2) NOT NULL CHECK (average_price > 0),
  current_price DECIMAL(10, 2),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- Dividenden Tabelle
CREATE TABLE IF NOT EXISTS dividends (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  holding_id UUID REFERENCES holdings(id) ON DELETE CASCADE NOT NULL,
  amount DECIMAL(10, 2) NOT NULL CHECK (amount > 0),
  date DATE NOT NULL,
  currency TEXT NOT NULL DEFAULT 'EUR',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- Row Level Security (RLS) aktivieren
ALTER TABLE portfolios ENABLE ROW LEVEL SECURITY;
ALTER TABLE holdings ENABLE ROW LEVEL SECURITY;
ALTER TABLE dividends ENABLE ROW LEVEL SECURITY;

-- RLS Policies für Portfolios
CREATE POLICY "Users can view their own portfolios"
  ON portfolios FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own portfolios"
  ON portfolios FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own portfolios"
  ON portfolios FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own portfolios"
  ON portfolios FOR DELETE
  USING (auth.uid() = user_id);

-- RLS Policies für Holdings
CREATE POLICY "Users can view holdings from their portfolios"
  ON holdings FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM portfolios
      WHERE portfolios.id = holdings.portfolio_id
      AND portfolios.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert holdings to their portfolios"
  ON holdings FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM portfolios
      WHERE portfolios.id = holdings.portfolio_id
      AND portfolios.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update holdings from their portfolios"
  ON holdings FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM portfolios
      WHERE portfolios.id = holdings.portfolio_id
      AND portfolios.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete holdings from their portfolios"
  ON holdings FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM portfolios
      WHERE portfolios.id = holdings.portfolio_id
      AND portfolios.user_id = auth.uid()
    )
  );

-- RLS Policies für Dividenden
CREATE POLICY "Users can view dividends from their holdings"
  ON dividends FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM holdings
      JOIN portfolios ON portfolios.id = holdings.portfolio_id
      WHERE holdings.id = dividends.holding_id
      AND portfolios.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert dividends to their holdings"
  ON dividends FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM holdings
      JOIN portfolios ON portfolios.id = holdings.portfolio_id
      WHERE holdings.id = dividends.holding_id
      AND portfolios.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update dividends from their holdings"
  ON dividends FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM holdings
      JOIN portfolios ON portfolios.id = holdings.portfolio_id
      WHERE holdings.id = dividends.holding_id
      AND portfolios.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete dividends from their holdings"
  ON dividends FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM holdings
      JOIN portfolios ON portfolios.id = holdings.portfolio_id
      WHERE holdings.id = dividends.holding_id
      AND portfolios.user_id = auth.uid()
    )
  );

-- Indexes für bessere Performance
CREATE INDEX IF NOT EXISTS portfolios_user_id_idx ON portfolios(user_id);
CREATE INDEX IF NOT EXISTS holdings_portfolio_id_idx ON holdings(portfolio_id);
CREATE INDEX IF NOT EXISTS holdings_symbol_idx ON holdings(symbol);
CREATE INDEX IF NOT EXISTS dividends_holding_id_idx ON dividends(holding_id);
CREATE INDEX IF NOT EXISTS dividends_date_idx ON dividends(date);

-- Funktion für automatisches updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = TIMEZONE('utc', NOW());
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger für updated_at
CREATE TRIGGER update_portfolios_updated_at BEFORE UPDATE ON portfolios
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_holdings_updated_at BEFORE UPDATE ON holdings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

