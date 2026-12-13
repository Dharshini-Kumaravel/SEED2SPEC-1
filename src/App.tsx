import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Layout } from './components/Layout';
import { LandingPage } from './pages/LandingPage';
import { DeveloperAuthPage as AuthPage } from './pages/DeveloperAuthPage';
import { ClientOverview } from './pages/ClientOverview';
import { DiscoverAndCreate } from './pages/DiscoverAndCreate';
import { RequirementAnalysis } from './pages/RequirementAnalysis';
import { ClarificationsPage } from './pages/ClarificationsPage';
import { RecommendationsPage } from './pages/RecommendationsPage';
import { VisualBlueprintPage } from './pages/VisualBlueprintPage';
import { ProjectBriefPage } from './pages/ProjectBriefPage';
import { DeliverablesPage } from './pages/DeliverablesPage';
import { TaskTrackerPage } from './pages/TaskTrackerPage';
import { MessagesPage } from './pages/MessagesPage';
import { DeveloperDashboard } from './pages/DeveloperDashboard';
import { NotificationsPage, SettingsPage } from './pages/NotificationsAndSettings';
import { ProjectConnectionPage } from './pages/ProjectConnectionPage';
import { PreviousDesignsPage } from './pages/PreviousDesignsPage';

const AppRouter: React.FC = () => {
  const { currentPage, isAuthenticated } = useApp();

  if (!isAuthenticated) {
    if (currentPage === 'auth') return <AuthPage />;
    return <LandingPage />;
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'overview':
      case 'projects':
        return <ClientOverview />;
      case 'discover':
        return <DiscoverAndCreate />;
      case 'analysis':
        return <RequirementAnalysis />;
      case 'clarifications':
        return <ClarificationsPage />;
      case 'recommendations':
        return <RecommendationsPage />;
      case 'blueprint':
        return <VisualBlueprintPage />;
      case 'brief':
        return <ProjectBriefPage />;
      case 'deliverables':
        return <DeliverablesPage />;
      case 'progress':
      case 'dev-tasks':
        return <TaskTrackerPage />;
      case 'messages':
        return <MessagesPage />;
      case 'notifications':
        return <NotificationsPage />;
      case 'settings':
        return <SettingsPage />;
      case 'dev-overview':
        return <DeveloperDashboard view="overview" />;
      case 'dev-projects':
        return <DeveloperDashboard view="projects" />;
      case 'dev-requirements':
        return <DeveloperDashboard view="requirements" />;
      case 'dev-ask':
        return <DeveloperDashboard view="ask" />;
      case 'connections':
        return <ProjectConnectionPage />;
      case 'previous-designs':
        return <PreviousDesignsPage />;
      default:
        return <ClientOverview />;
    }
  };

  return <Layout>{renderPage()}</Layout>;
};

export function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}

export default App;
