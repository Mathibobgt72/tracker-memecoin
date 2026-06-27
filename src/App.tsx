import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { TerminalPage } from './pages/TerminalPage';
import { AlertsPage } from './pages/AlertsPage';
import { PositionsPage } from './pages/PositionsPage';
import { WatchlistPage } from './pages/WatchlistPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<TerminalPage />} />
        <Route path="/alerts" element={<AlertsPage />} />
        <Route path="/positions" element={<PositionsPage />} />
        <Route path="/watchlist" element={<WatchlistPage />} />
      </Routes>
    </BrowserRouter>
  );
}
