import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { FinanceProvider } from './context/FinanceContext';
import LoginForm from './components/Auth/LoginForm';
import Dashboard from './components/Dashboard/Dashboard';
import TransactionForm from './components/Transactions/TransactionForm';
import Reports from './components/Reports/Reports';
import Profile from './components/Auth/Profile';
import Navbar from './components/Layout/Navbar';
import SplashScreen from './components/Common/SplashScreen';
import { AnimatePresence } from 'framer-motion';

const AppContent = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showSplash, setShowSplash] = useState(true);

  if (showSplash) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />;
  }

  if (!user) {
    return <LoginForm />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'add': return <TransactionForm onComplete={() => setActiveTab('dashboard')} />;
      case 'reports': return <Reports />;
      case 'profile': return <Profile />;
      default: return <Dashboard />;
    }
  };

  return (
    <div style={{ minHeight: '100vh', paddingBottom: '70px' }}>
      <AnimatePresence mode="wait">
        {renderContent()}
      </AnimatePresence>
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <FinanceProvider>
        <AppContent />
      </FinanceProvider>
    </AuthProvider>
  );
}

export default App;
