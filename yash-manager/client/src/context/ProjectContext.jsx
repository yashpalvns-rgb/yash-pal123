import React, { createContext, useContext, useState, useCallback } from 'react';
import { api, useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const ProjectContext = createContext(null);

export const useProjects = () => {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error('useProjects must be used within a ProjectProvider');
  }
  return context;
};

export const ProjectProvider = ({ children }) => {
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  const [dashboardStats, setDashboardStats] = useState(null);
  
  // Loading indicators
  const [loadingProjects, setLoadingProjects] = useState(false);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [loadingDashboard, setLoadingDashboard] = useState(false);

  const { addToast } = useToast();
  const { user } = useAuth();

  // 1. Fetch All Projects
  const fetchProjects = useCallback(async () => {
    try {
      setLoadingProjects(true);
      const res = await api.get('/projects');
      if (res.data.success) {
        setProjects(res.data.data);
      }
    } catch (error) {
      console.error(error);
      addToast('Failed to load projects roster', 'danger');
    } finally {
      setLoadingProjects(false);
    }
  }, [addToast]);

  // 2. Fetch Tasks with Filters
  const fetchTasks = useCallback(async (filters = {}) => {
    try {
      setLoadingTasks(true);
      const queryParams = new URLSearchParams();
      if (filters.project) queryParams.append('project', filters.project);
      if (filters.status) queryParams.append('status', filters.status);
      if (filters.priority) queryParams.append('priority', filters.priority);
      if (filters.search) queryParams.append('search', filters.search);

      const res = await api.get(`/tasks?${queryParams.toString()}`);
      if (res.data.success) {
        setTasks(res.data.data);
      }
    } catch (error) {
      console.error(error);
      addToast('Failed to load project tasks', 'danger');
    } finally {
      setLoadingTasks(false);
    }
  }, [addToast]);

  // 3. Fetch Team Members list
  const fetchTeamMembers = useCallback(async () => {
    try {
      setLoadingMembers(true);
      const res = await api.get('/users');
      if (res.data.success) {
        setTeamMembers(res.data.data);
      }
    } catch (error) {
      console.error(error);
      addToast('Failed to fetch team member roster', 'danger');
    } finally {
      setLoadingMembers(false);
    }
  }, [addToast]);

  // 4. Fetch Dashboard analytical metrics
  const fetchDashboardStats = useCallback(async () => {
    try {
      setLoadingDashboard(true);
      const res = await api.get('/users/dashboard');
      if (res.data.success) {
        setDashboardStats(res.data.data);
      }
    } catch (error) {
      console.error(error);
      addToast('Failed to aggregate dashboard metrics', 'danger');
    } finally {
      setLoadingDashboard(false);
    }
  }, [addToast]);

  // 5. Create Project (Admin-only verified)
  const createProject = async (projectData) => {
    try {
      const res = await api.post('/projects', projectData);
      if (res.data.success) {
        setProjects((prev) => [res.data.data, ...prev]);
        addToast(`Project "${projectData.name}" created successfully!`, 'success');
        // Refresh dashboard metrics
        fetchDashboardStats();
        return { success: true };
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to create project';
      addToast(msg, 'danger');
      return { success: false, error: msg };
    }
  };

  // 6. Update Project (Admin-only verified)
  const updateProject = async (id, updatedData) => {
    try {
      const res = await api.put(`/projects/${id}`, updatedData);
      if (res.data.success) {
        setProjects((prev) =>
          prev.map((proj) => (proj._id === id ? res.data.data : proj))
        );
        addToast('Project configurations updated successfully', 'success');
        fetchDashboardStats();
        return { success: true };
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to update project';
      addToast(msg, 'danger');
      return { success: false, error: msg };
    }
  };

  // 7. Delete Project (Admin cascading)
  const deleteProject = async (id) => {
    try {
      const res = await api.delete(`/projects/${id}`);
      if (res.data.success) {
        setProjects((prev) => prev.filter((proj) => proj._id !== id));
        // Remove local tasks of deleted project
        setTasks((prev) => prev.filter((task) => task.project?._id !== id));
        addToast('Project and its associated tasks deleted successfully', 'success');
        fetchDashboardStats();
        return { success: true };
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to delete project';
      addToast(msg, 'danger');
      return { success: false, error: msg };
    }
  };

  // 8. Create Task (Admin-only)
  const createTask = async (taskData) => {
    try {
      const res = await api.post('/tasks', taskData);
      if (res.data.success) {
        setTasks((prev) => [res.data.data, ...prev]);
        addToast(`Task "${taskData.title}" created & assigned`, 'success');
        fetchDashboardStats();
        return { success: true };
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to create task';
      addToast(msg, 'danger');
      return { success: false, error: msg };
    }
  };

  // 9. Update Task (Admin fully, Member status only)
  const updateTask = async (id, taskData) => {
    try {
      // Optimistic updates for snappy Kanban Board drags
      let oldTask;
      if (taskData.status) {
        setTasks((prev) =>
          prev.map((t) => {
            if (t._id === id) {
              oldTask = { ...t };
              return { ...t, status: taskData.status };
            }
            return t;
          })
        );
      }

      const res = await api.put(`/tasks/${id}`, taskData);
      if (res.data.success) {
        // Replace with actual database values
        setTasks((prev) =>
          prev.map((t) => (t._id === id ? res.data.data : t))
        );
        
        // Quietly update dashboard metrics
        fetchDashboardStats();
        return { success: true };
      }
    } catch (error) {
      // Revert optimistic update
      fetchTasks();
      const msg = error.response?.data?.message || 'Failed to update task';
      addToast(msg, 'danger');
      return { success: false, error: msg };
    }
  };

  // 10. Delete Task (Admin-only)
  const deleteTask = async (id) => {
    try {
      const res = await api.delete(`/tasks/${id}`);
      if (res.data.success) {
        setTasks((prev) => prev.filter((t) => t._id !== id));
        addToast('Task deleted successfully', 'success');
        fetchDashboardStats();
        return { success: true };
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to delete task';
      addToast(msg, 'danger');
      return { success: false, error: msg };
    }
  };

  const value = {
    projects,
    tasks,
    teamMembers,
    dashboardStats,
    loadingProjects,
    loadingTasks,
    loadingMembers,
    loadingDashboard,
    fetchProjects,
    fetchTasks,
    fetchTeamMembers,
    fetchDashboardStats,
    createProject,
    updateProject,
    deleteProject,
    createTask,
    updateTask,
    deleteTask,
  };

  return <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>;
};
