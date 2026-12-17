-- Duosave Supabase Schema & Seed Data
-- Project: wbkvfvdajsfuntrdtyjx
-- PERINGATAN: Script ini akan menimpa (DROP & RECREATE) tabel existing:
-- duosave_savings, duosave_transactions, dan duosave_project_tags.

DROP TABLE IF EXISTS public.duosave_transactions CASCADE;
DROP TABLE IF EXISTS public.duosave_savings CASCADE;
DROP TABLE IF EXISTS public.duosave_project_tags CASCADE;

-- 1. Tabel Tabungan Bulanan (Dhita & Ferdi)
CREATE TABLE public.duosave_savings (
  id TEXT PRIMARY KEY,
  member TEXT NOT NULL CHECK (member IN ('dhita', 'ferdi')),
  year INTEGER NOT NULL CHECK (year >= 2020 AND year <= 2100),
  month INTEGER NOT NULL CHECK (month >= 1 AND month <= 12),
  target_amount INTEGER NOT NULL CHECK (target_amount > 0),
  saved_amount INTEGER NOT NULL CHECK (saved_amount >= 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (member, year, month)
);

-- 2. Tabel Riwayat Transaksi
CREATE TABLE public.duosave_transactions (
  id TEXT PRIMARY KEY,
  date DATE NOT NULL,
  title TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('EXPENSE', 'INVESTMENT_OUT', 'INVESTMENT_IN')),
  project_tag TEXT,
  amount INTEGER NOT NULL CHECK (amount > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Tabel Tag Proyek Tersimpan
CREATE TABLE public.duosave_project_tags (
  name TEXT PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_duosave_transactions_date ON public.duosave_transactions (date DESC);
CREATE INDEX idx_duosave_savings_member_period ON public.duosave_savings (member, year DESC, month DESC);

-- RLS Policies (untuk aplikasi personal bersama Dhita & Ferdi)
ALTER TABLE public.duosave_savings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.duosave_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.duosave_project_tags ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow full access on duosave_savings"
  ON public.duosave_savings FOR ALL TO anon, authenticated
  USING (true) WITH CHECK (true);

CREATE POLICY "Allow full access on duosave_transactions"
  ON public.duosave_transactions FOR ALL TO anon, authenticated
  USING (true) WITH CHECK (true);

CREATE POLICY "Allow full access on duosave_project_tags"
  ON public.duosave_project_tags FOR ALL TO anon, authenticated
  USING (true) WITH CHECK (true);

-- Seed Data: Tag Proyek
INSERT INTO public.duosave_project_tags (name) VALUES
  ('Ketan Susu'),
  ('Photobooth');

-- Seed Data: Tabungan Dhita (Okt 2025 - Sep 2026, Rp1.200.000)
INSERT INTO public.duosave_savings (id, member, year, month, target_amount, saved_amount, updated_at) VALUES
  ('dhita-2025-10', 'dhita', 2025, 10, 100000, 100000, '2026-12-01T00:00:00Z'),
  ('dhita-2025-11', 'dhita', 2025, 11, 100000, 100000, '2026-12-01T00:00:00Z'),
  ('dhita-2025-12', 'dhita', 2025, 12, 100000, 100000, '2026-12-01T00:00:00Z'),
  ('dhita-2026-01', 'dhita', 2026, 1, 100000, 100000, '2026-12-01T00:00:00Z'),
  ('dhita-2026-02', 'dhita', 2026, 2, 100000, 100000, '2026-12-01T00:00:00Z'),
  ('dhita-2026-03', 'dhita', 2026, 3, 100000, 100000, '2026-12-01T00:00:00Z'),
  ('dhita-2026-04', 'dhita', 2026, 4, 100000, 100000, '2026-12-01T00:00:00Z'),
  ('dhita-2026-05', 'dhita', 2026, 5, 100000, 100000, '2026-12-01T00:00:00Z'),
  ('dhita-2026-06', 'dhita', 2026, 6, 100000, 100000, '2026-12-01T00:00:00Z'),
  ('dhita-2026-07', 'dhita', 2026, 7, 100000, 100000, '2026-12-01T00:00:00Z'),
  ('dhita-2026-08', 'dhita', 2026, 8, 100000, 100000, '2026-12-01T00:00:00Z'),
  ('dhita-2026-09', 'dhita', 2026, 9, 100000, 100000, '2026-12-01T00:00:00Z'),

  -- Seed Data: Tabungan Ferdi (Jan 2026 - Des 2026, Rp1.200.000)
  ('ferdi-2026-01', 'ferdi', 2026, 1, 100000, 100000, '2026-12-01T00:00:00Z'),
  ('ferdi-2026-02', 'ferdi', 2026, 2, 100000, 100000, '2026-12-01T00:00:00Z'),
  ('ferdi-2026-03', 'ferdi', 2026, 3, 100000, 100000, '2026-12-01T00:00:00Z'),
  ('ferdi-2026-04', 'ferdi', 2026, 4, 100000, 100000, '2026-12-01T00:00:00Z'),
  ('ferdi-2026-05', 'ferdi', 2026, 5, 100000, 100000, '2026-12-01T00:00:00Z'),
  ('ferdi-2026-06', 'ferdi', 2026, 6, 100000, 100000, '2026-12-01T00:00:00Z'),
  ('ferdi-2026-07', 'ferdi', 2026, 7, 100000, 100000, '2026-12-01T00:00:00Z'),
  ('ferdi-2026-08', 'ferdi', 2026, 8, 100000, 100000, '2026-12-01T00:00:00Z'),
  ('ferdi-2026-09', 'ferdi', 2026, 9, 100000, 100000, '2026-12-01T00:00:00Z'),
  ('ferdi-2026-10', 'ferdi', 2026, 10, 100000, 100000, '2026-12-01T00:00:00Z'),
  ('ferdi-2026-11', 'ferdi', 2026, 11, 100000, 100000, '2026-12-01T00:00:00Z'),
  ('ferdi-2026-12', 'ferdi', 2026, 12, 100000, 100000, '2026-12-01T00:00:00Z');

-- Seed Data: Riwayat Transaksi (17 transaksi)
INSERT INTO public.duosave_transactions (id, date, title, type, project_tag, amount, created_at) VALUES
  ('tx-seed-01', '2025-11-14', 'Nonton Pangku', 'EXPENSE', NULL, 60000, '2025-11-14T10:00:00Z'),
  ('tx-seed-02', '2026-04-11', 'Ngeroom', 'EXPENSE', NULL, 250000, '2026-04-11T10:00:00Z'),
  ('tx-seed-03', '2026-04-11', 'Jajan selama ngeroom', 'EXPENSE', NULL, 80000, '2026-04-11T11:00:00Z'),
  ('tx-seed-04', '2026-04-11', 'Parkir', 'EXPENSE', NULL, 25000, '2026-04-11T12:00:00Z'),
  ('tx-seed-05', '2026-04-29', 'Investasi Photobooth', 'INVESTMENT_OUT', 'Photobooth', 250000, '2026-04-29T10:00:00Z'),
  ('tx-seed-06', '2026-05-03', 'Investasi Photobooth', 'INVESTMENT_OUT', 'Photobooth', 100000, '2026-05-03T10:00:00Z'),
  ('tx-seed-07', '2026-05-15', 'Investasi Photobooth', 'INVESTMENT_OUT', 'Photobooth', 200000, '2026-05-15T10:00:00Z'),
  ('tx-seed-08', '2026-05-15', 'Investasi Photobooth', 'INVESTMENT_OUT', 'Photobooth', 193000, '2026-05-15T11:00:00Z'),
  ('tx-seed-09', '2026-05-29', 'Investasi Photobooth', 'INVESTMENT_OUT', 'Photobooth', 600000, '2026-05-29T10:00:00Z'),
  ('tx-seed-10', '2026-07-31', 'Bagi Hasil Investasi Photobooth', 'INVESTMENT_IN', 'Photobooth', 400000, '2026-07-31T10:00:00Z'),
  ('tx-seed-11', '2026-07-31', 'Ngeroom', 'EXPENSE', NULL, 250000, '2026-07-31T11:00:00Z'),
  ('tx-seed-12', '2026-09-18', 'Bagi Hasil Investasi Photobooth', 'INVESTMENT_IN', 'Photobooth', 793000, '2026-09-18T10:00:00Z'),
  ('tx-seed-13', '2026-09-19', 'Anniv', 'EXPENSE', NULL, 148000, '2026-09-19T10:00:00Z'),
  ('tx-seed-14', '2026-09-29', 'Investasi Tansu', 'INVESTMENT_OUT', 'Ketan Susu', 400000, '2026-09-29T10:00:00Z'),
  ('tx-seed-15', '2026-10-10', 'Investasi Ketan Susu', 'INVESTMENT_IN', 'Ketan Susu', 100000, '2026-10-10T10:00:00Z'),
  ('tx-seed-16', '2026-10-19', 'Bagi Hasil Investasi Photobooth', 'INVESTMENT_IN', 'Photobooth', 150000, '2026-10-19T10:00:00Z'),
  ('tx-seed-17', '2026-11-28', 'Investasi Ketan Susu', 'INVESTMENT_IN', 'Ketan Susu', 50000, '2026-11-28T10:00:00Z');
