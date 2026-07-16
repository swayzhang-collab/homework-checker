import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import ChecklistPage from './pages/ChecklistPage';
import ParentReviewPage from './pages/ParentReviewPage';
import DashboardPage from './pages/DashboardPage';
import SettingsPage from './pages/SettingsPage';
import BottomNav from './components/BottomNav';
import './App.css';

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <div className="app">
        <main className="main-content">
          <Routes>
            <Route path="/" element={<ChecklistPage />} />
            <Route path="/review" element={<ParentReviewPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
        </main>
        <BottomNav />
      </div>
    </BrowserRouter>
  );
};

export default App;
