import React, { useState } from 'react';
import { Layout } from './components/Layout';
import { IdentifyStray } from './views/IdentifyStray';
import { CreateQR } from './views/CreateQR';
import { HealthAnalyzer } from './views/HealthAnalyzer';
import { FindRescuer } from './views/FindRescuer';
import { RouteOptimizer } from './views/RouteOptimizer';
import { Landing } from './views/Landing';
import { ViewState } from './types';

export default function App() {
  const [showLanding, setShowLanding] = useState(true);
  const [currentView, setCurrentView] = useState<ViewState>('identify');

  const renderView = () => {
    switch (currentView) {
      case 'identify':
        return <IdentifyStray onNavigate={setCurrentView} />;
      case 'create':
        return <CreateQR />;
      case 'health':
        return <HealthAnalyzer />;
      case 'rescuer':
        return <FindRescuer />;
      case 'route':
        return <RouteOptimizer />;
      default:
        return <IdentifyStray onNavigate={setCurrentView} />;
    }
  };

  if (showLanding) {
    return <Landing onGetStarted={() => setShowLanding(false)} />;
  }

  return (
    <Layout currentView={currentView} onNavigate={setCurrentView}>
      {renderView()}
    </Layout>
  );
}