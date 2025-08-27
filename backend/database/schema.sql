-- Users table
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Groups table
CREATE TABLE IF NOT EXISTS groups (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    currency TEXT DEFAULT 'USD',
    created_by INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Group members table (many-to-many relationship)
CREATE TABLE IF NOT EXISTS group_members (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    group_id INTEGER,
    user_id INTEGER,
    joined_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE(group_id, user_id)
);

-- Expenses table
CREATE TABLE IF NOT EXISTS expenses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    group_id INTEGER,
    description TEXT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    currency TEXT NOT NULL,
    paid_by INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE,
    FOREIGN KEY (paid_by) REFERENCES users(id)
);

-- Expense splits table (tracks how expenses are split among members)
CREATE TABLE IF NOT EXISTS expense_splits (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    expense_id INTEGER,
    user_id INTEGER,
    amount DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (expense_id) REFERENCES expenses(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Insert default currencies
CREATE TABLE IF NOT EXISTS currencies (
    code TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    symbol TEXT NOT NULL,
    rate_to_usd DECIMAL(10,6) DEFAULT 1.0
);

-- Insert sample currencies with approximate rates
INSERT OR IGNORE INTO currencies (code, name, symbol, rate_to_usd) VALUES
('USD', 'US Dollar', '$', 1.0),
('EUR', 'Euro', '€', 0.85),
('GBP', 'British Pound', '£', 0.73),
('JPY', 'Japanese Yen', '¥', 110.0),
('CAD', 'Canadian Dollar', 'C$', 1.25),
('AUD', 'Australian Dollar', 'A$', 1.35),
('CHF', 'Swiss Franc', 'CHF', 0.92),
('CNY', 'Chinese Yuan', '¥', 6.45),
('SEK', 'Swedish Krona', 'kr', 8.60),
('NZD', 'New Zealand Dollar', 'NZ$', 1.42),
('MXN', 'Mexican Peso', '$', 20.0),
('SGD', 'Singapore Dollar', 'S$', 1.35),
('HKD', 'Hong Kong Dollar', 'HK$', 7.80),
('NOK', 'Norwegian Krone', 'kr', 8.50),
('KRW', 'South Korean Won', '₩', 1180.0),
('TRY', 'Turkish Lira', '₺', 8.50),
('RUB', 'Russian Ruble', '₽', 75.0),
('INR', 'Indian Rupee', '₹', 74.0),
('BRL', 'Brazilian Real', 'R$', 5.20),
('ZAR', 'South African Rand', 'R', 14.50),
('ARS', 'Argentine Peso', '$', 100.0),
('CLP', 'Chilean Peso', '$', 800.0),
('COP', 'Colombian Peso', '$', 3800.0),
('PEN', 'Peruvian Sol', 'S/', 4.0),
('UYU', 'Uruguayan Peso', '$U', 44.0),
('ESP', 'Spanish Peseta', '₧', 166.0);

-- Insert sample users
INSERT OR IGNORE INTO users (name, email) VALUES
('John Doe', 'john@example.com'),
('Jane Smith', 'jane@example.com'),
('Carlos Rodriguez', 'carlos@example.com'),
('Maria Garcia', 'maria@example.com');
