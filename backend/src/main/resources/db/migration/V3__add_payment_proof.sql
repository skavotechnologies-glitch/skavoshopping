-- Migration V3: Add transaction_id and payment_proof to orders for QR payments
ALTER TABLE orders ADD COLUMN IF NOT EXISTS transaction_id VARCHAR(100) NULL;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_proof LONGTEXT NULL;

