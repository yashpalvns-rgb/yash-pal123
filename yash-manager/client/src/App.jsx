import React, { useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';

// Context Providers
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { ProjectProvider } from './context/ProjectContext';

// Navigation Guards & Layouts
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import ProjectModal from './components/ProjectModal';

// Content Pages
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import Tasks from './pages/Tasks';
import Team from './pages/Team';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';

// Inner Layout Shell Wrapper
const AppLayout = ({ children, openProjectModal }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  // Mapping page paths to Navbar headings
  const getHeaderTitle = () => {
    switch (location.pathname) {
      case '/dashboard':
        return 'System Dashboard';
      case '/projects':
        return 'Project Boards';
      case '/tasks':
        return 'Kanban Workspaces';
      case '/team':
        return 'Workspace Collaborators';
      case '/profile':
        return 'Profile Configurations';
      default:
        return 'Team Task Manager';
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-obsidian-950">
      {/* Sidebar Navigation */}
      <Sidebar 
        isOpen={sidebarOpen} 
        toggleSidebar={() => setSidebarOpen(!sidebarOpen)} 
        openProjectModal={openProjectModal}
      />

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <Navbar 
          title={getHeaderTitle()} 
          toggleSidebar={() => setSidebarOpen(!sidebarOpen)} 
        />
        {/* Render Active Page Content */}
        {children}
      </div>
    </div>
  );
};

const App = () => {
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);

  return (
    <ToastProvider>
      <AuthProvider>
        <ProjectProvider>
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* Protected SaaS Layout Routes */}
            <Route
              path="/*"
              element={
                <ProtectedRoute>
                  <AppLayout openProjectModal={() => setIsProjectModalOpen(true)}>
                    <Routes>
                      {/* Default landing redirect to dashboard */}
                      <Route path="/" element={<Navigate to="/dashboard" replace />} />
                      
                      <Route path="/dashboard" element={<Dashboard />} />
                      <Route path="/projects" element={<Projects />} />
                      <Route path="/tasks" element={<Tasks />} />
                      <Route path="/team" element={<Team />} />
                      <Route path="/profile" element={<Profile />} />
                      
                      {/* Sub-routing fallback */}
                      <Route path="*" element={<NotFound />} />
                    </Routes>
                  </AppLayout>
                </ProtectedRoute>
              }
            />
          </Routes>

          {/* Quick Create Project Modal for Admin Sidebar CTA */}
          <ProjectModal
            isOpen={isProjectModalOpen}
            onClose={() => setIsProjectModalOpen(false)}
          />
        </ProjectProvider>
      </AuthProvider>
    </ToastProvider>
  );
};

export default App;
