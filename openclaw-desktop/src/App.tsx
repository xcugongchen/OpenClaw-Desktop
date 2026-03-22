import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { SidebarLayout } from '@/layouts/SidebarLayout';
import { DashboardPage } from '@/pages/DashboardPage';
import { ChatPage } from '@/pages/ChatPage';
import { SchedulerPage } from '@/pages/SchedulerPage';
import { SkillsPage } from '@/pages/SkillsPage';
import { UsagePage } from '@/pages/UsagePage';
import { AutomationPage } from '@/pages/AutomationPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { DocsPage } from '@/pages/DocsPage';

function App() {
  return (
    <Router>
      <SidebarLayout>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/scheduler" element={<SchedulerPage />} />
          <Route path="/skills" element={<SkillsPage />} />
          <Route path="/usage" element={<UsagePage />} />
          <Route path="/automation" element={<AutomationPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/docs" element={<DocsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </SidebarLayout>
    </Router>
  );
}

export default App;
