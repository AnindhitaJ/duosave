import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { DashboardPage } from './pages/DashboardPage';
import { SavingsPage } from './pages/SavingsPage';
import { TransactionsPage } from './pages/TransactionsPage';
import { InvestmentsPage } from './pages/InvestmentsPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { useDuosaveStore } from './store/useDuosaveStore';

export function App() {
  const initSync = useDuosaveStore((s) => s.initSync);

  useEffect(() => {
    void initSync();
  }, [initSync]);

  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/savings" element={<SavingsPage />} />
          <Route path="/transactions" element={<TransactionsPage />} />
          <Route path="/investments" element={<InvestmentsPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
