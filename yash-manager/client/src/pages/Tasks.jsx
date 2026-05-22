import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Search, Filter, RefreshCw } from 'lucide-react';
import { useProjects } from '../context/ProjectContext';
import { useAuth } from '../context/AuthContext';
import KanbanBoard from '../components/KanbanBoard';
import TaskModal from '../components/TaskModal';

const Tasks = () => {
  const { 
    tasks, 
    projects, 
    loadingTasks, 
    fetchTasks, 
    fetchProjects 
  } = useProjects();
  const { user } = useAuth();

  const [selectedProject, setSelectedProject] = useState('');
  const [selectedPriority, setSelectedPriority] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);

  const isAdmin = user?.role === 'admin';

  // Memoized task refetch trigger
  const triggerFetch = useCallback(() => {
    fetchTasks({
      project: selectedProject,
      priority: selectedPriority,
      search: searchQuery,
    });
  }, [fetchTasks, selectedProject, selectedPriority, searchQuery]);

  // Load project scopes and initial task boards
  useEffect(() => {
    fetchProjects();
    triggerFetch();
  }, [fetchProjects, selectedProject, selectedPriority, searchQuery]); // Live re-fetching on filter toggles!

  const handleTaskCardClick = (task) => {
    setTaskToEdit(task);
    setIsModalOpen(true);
  };

  const handleCreateClick = () => {
    setTaskToEdit(null);
    setIsModalOpen(true);
  };

  return (
    <div className="flex-1 p-6 space-y-6 flex flex-col overflow-hidden">
      {/* Top Filter and Actions Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4 shrink-0">
        <div>
          <h2 className="text-base font-bold text-white tracking-wide">
            Project Kanban Boards
          </h2>
          <p className="text-xs text-slate-400">
            Drag and drop cards across columns to coordinate status updates.
          </p>
        </div>

        {/* Create Task Button (Admins only) */}
        {isAdmin && (
          <button
            onClick={handleCreateClick}
            className="btn-primary text-xs px-4 py-2.5 shrink-0"
          >
            <Plus className="w-4 h-4 shrink-0" />
            Create Task
          </button>
        )}
      </div>

      {/* Dynamic Filters Area */}
      <div className="flex flex-col md:flex-row gap-4 p-4 rounded-xl border border-white/5 bg-white/[0.01] shrink-0">
        {/* Full Text Search */}
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search task titles, criteria, specs..."
            className="w-full pl-10 pr-4 py-2.5 rounded-lg glass-input text-xs font-semibold"
          />
        </div>

        {/* Project Scoper Dropdown */}
        <div className="w-full md:w-56 relative">
          <select
            value={selectedProject}
            onChange={(e) => setSelectedProject(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg glass-input text-xs font-semibold bg-obsidian-950 text-slate-200"
          >
            <option value="" className="bg-obsidian-950 text-slate-400">All Workspace Projects</option>
            {projects.map((p) => (
              <option key={p._id} value={p._id} className="bg-obsidian-950 text-slate-200">
                {p.name}
              </option>
            ))}
          </select>
        </div>

        {/* Priority Filter */}
        <div className="w-full md:w-48 relative">
          <select
            value={selectedPriority}
            onChange={(e) => setSelectedPriority(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg glass-input text-xs font-semibold bg-obsidian-950 text-slate-200"
          >
            <option value="" className="bg-obsidian-950 text-slate-400">All Priorities</option>
            <option value="low" className="bg-obsidian-950 text-slate-200">Low Priority</option>
            <option value="medium" className="bg-obsidian-950 text-slate-200">Medium Priority</option>
            <option value="high" className="bg-obsidian-950 text-slate-200">High Priority</option>
          </select>
        </div>

        {/* Clear Filters Helper */}
        {(selectedProject || selectedPriority || searchQuery) && (
          <button
            onClick={() => {
              setSelectedProject('');
              setSelectedPriority('');
              setSearchQuery('');
            }}
            className="btn-secondary text-xs px-3 py-2 shrink-0 self-start md:self-auto flex items-center justify-center gap-1.5"
            title="Reset Filters"
          >
            Clear Filters
          </button>
        )}
      </div>

      {/* Main Kanban Content Area */}
      <div className="flex-1 overflow-y-auto min-h-0 pr-1">
        {loadingTasks ? (
          <div className="h-full flex items-center justify-center p-12">
            <div className="flex flex-col items-center gap-3">
              <div className="w-10 h-10 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
              <p className="text-xs text-slate-500 font-semibold tracking-wider uppercase">Loading task flows...</p>
            </div>
          </div>
        ) : (
          <KanbanBoard
            tasks={tasks}
            onTaskClick={handleTaskCardClick}
          />
        )}
      </div>

      {/* Task Modal Details Viewer & Modifier mounting */}
      <TaskModal
        isOpen={isModalOpen}
        taskToEdit={taskToEdit}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
};

export default Tasks;
