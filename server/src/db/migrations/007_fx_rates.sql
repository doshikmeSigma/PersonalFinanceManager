CREATE TABLE fx_rates (
  base TEXT NOT NULL CHECK (base IN ('RUB', 'USD', 'EUR')),
  quote TEXT NOT NULL CHECK (quote IN ('RUB', 'USD', 'EUR')),
  date TEXT NOT NULL CHECK (date GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
  rate REAL NOT NULL CHECK (rate > 0),
  PRIMARY KEY (base, quote, date),
  CHECK (base <> quote)
);