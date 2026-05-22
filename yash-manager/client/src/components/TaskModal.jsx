import React, { useState, useEffect } from 'react';
import { X, Trash2 } from 'lucide-react';
import { useProjects } from '../context/ProjectContext';
import { useAuth } from '../context/AuthContext';

const TaskModal = ({ isOpen, onClose, taskToEdit = null }) => {
  const { createTask, updateTask, deleteTask, projects, fetchProjects, teamMembers, fetchTeamMembers } = useProjects();
  const { user } = useAuth();
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');
  const [projectId, setProjectId] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const isAdmin = user?.role === 'admin';

  // Load project list and team member lists
  useEffect(() => {
    if (isOpen) {
      fetchProjects();
      fetchTeamMembers();
    }
  }, [isOpen, fetchProjects, fetchTeamMembers]);

  // Load task values if editing
  useEffect(() => {
    if (taskToEdit) {
      setTitle(taskToEdit.title || '');
      setDescription(taskToEdit.description || '');
      setPriority(taskToEdit.priority || 'medium');
      if (taskToEdit.dueDate) {
        setDueDate(new Date(taskToEdit.dueDate).toISOString().split('T')[0]);
      }
      setProjectId(taskToEdit.project?._id || '');
      setAssignedTo(taskToEdit.assignedTo?._id || '');
    } else {
      setTitle('');
      setDescription('');
      setPriority('medium');
      setDueDate('');
      setProjectId('');
      setAssignedTo('');
    }
  }, [taskToEdit, isOpen]);

  // Dynamically extract and list only valid members for the selected project
  const getProjectAssignees = () => {
    if (!projectId) return [];
    const selectedProj = projects.find((p) => p._id === projectId);
    if (!selectedProj) return [];

    // Return the project members plus the project owner (Admin)
    const validIds = new Set([
      selectedProj.owner?._id,
      ...(selectedProj.members?.map((m) => m._id) || []),
    ]);

    return teamMembers.filter((m) => validIds.has(m._id));
  };

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !dueDate || !projectId || !assignedTo) return;

    setIsSubmitting(true);
    const taskData = {
      title,
      description,
      priority,
      dueDate,
      project: projectId,
      assignedTo,
    };

    let result;
    if (taskToEdit) {
      // Member can only change status, but since status isn't in this detailed form,
      // it is mostly an Admin modifying details. Let's send the updates.
      result = await updateTask(taskToEdit._id, taskData);
    } else {
      result = await createTask(taskData);
    }

    setIsSubmitting(false);
    if (result.success) {
      onClose();
    }
  };

  const handleDelete = async () => {
    if (!taskToEdit || !window.confirm('Are you sure you want to delete this task?')) return;
    setIsDeleting(true);
    const result = await deleteTask(taskToEdit._id);
    setIsDeleting(false);
    if (result.success) {
      onClose();
    }
  };

  const activeAssignees = getProjectAssignees();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div 
        className="w-full max-w-lg rounded-2xl border border-white/5 glass-panel shadow-2xl overflow-hidden transform transition-all duration-300 scale-100"
        style={{ animation: 'modalEnter 0.25s ease-out forwards' }}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/5 bg-white/[0.02]">
          <h3 className="text-base font-bold text-white tracking-wide">
            {taskToEdit ? 'Task Details' : 'Create New Task'}
          </h3>
          <div className="flex items-center gap-2">
            {/* Delete button (Admins only, only when editing) */}
            {taskToEdit && isAdmin && (
              <button
                type="button"
                onClick={handleDelete}
                disabled={isDeleting}
                title="Delete Task"
                className="p-1.5 text-accent-danger hover:bg-accent-danger/10 border border-transparent hover:border-accent-danger/20 rounded-lg transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1 text-slate-400 hover:text-white rounded-lg transition-colors hover:bg-white/5"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body / Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Read Only/Action limitations overlay for members editing */}
          {!isAdmin && taskToEdit && (
            <div className="p-3 text-xs bg-brand-500/10 border border-brand-500/20 text-brand-300 rounded-lg">
              ℹ️ You are viewing this task in read-only mode. Members can adjust task columns directly in the Kanban board.
            </div>
          )}

          {/* Task Title */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Task Title
            </label>
            <input
              type="text"
              required
              disabled={taskToEdit && !isAdmin}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Design Landing Layouts"
              className="w-full px-4 py-2.5 rounded-lg glass-input text-sm disabled:opacity-60"
            />
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Task Description
            </label>
            <textarea
              rows={3}
              disabled={taskToEdit && !isAdmin}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detail out tasks requirements, specs, checklists..."
              className="w-full px-4 py-2.5 rounded-lg glass-input text-sm resize-none disabled:opacity-60"
            />
          </div>

          {/* Grid: Project & Assignee */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Project Select */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Select Project
              </label>
              <select
                required
                disabled={taskToEdit && !isAdmin}
                value={projectId}
                onChange={(e) => {
                  setProjectId(e.target.value);
                  setAssignedTo(''); // Reset assignee when project shifts
                }}
                className="w-full px-4 py-2.5 rounded-lg glass-input text-sm disabled:opacity-60"
              >
                <option value="" disabled className="bg-obsidian-950 text-slate-400">
                  Select a Project
                </option>
                {projects.map((p) => (
                  <option key={p._id} value={p._id} className="bg-obsidian-950 text-slate-200">
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Assignee Select */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Assignee
              </label>
              <select
                required
                disabled={(taskToEdit && !isAdmin) || !projectId}
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg glass-input text-sm disabled:opacity-60"
              >
                <option value="" disabled className="bg-obsidian-950 text-slate-400">
                  {!projectId ? 'Select Project First' : 'Select Team Member'}
                </option>
                {activeAssignees.map((m) => (
                  <option key={m._id} value={m._id} className="bg-obsidian-950 text-slate-200">
                    {m.name} ({m.role})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Grid: Priority & Due Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Priority Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Priority
              </label>
              <select
                required
                disabled={taskToEdit && !isAdmin}
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg glass-input text-sm disabled:opacity-60"
              >
                <option value="low" className="bg-obsidian-950 text-slate-200">Low Priority</option>
                <option value="medium" className="bg-obsidian-950 text-slate-200">Medium Priority</option>
                <option value="high" className="bg-obsidian-950 text-slate-200">High Priority</option>
              </select>
            </div>

            {/* Due Date */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Due Date
              </label>
              <input
                type="date"
                required
                disabled={taskToEdit && !isAdmin}
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg glass-input text-sm disabled:opacity-60"
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/5">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary text-xs px-4 py-2.5"
            >
              Close
            </button>
            {(!taskToEdit || isAdmin) && (
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary text-xs px-4 py-2.5"
              >
                {isSubmitting ? 'Saving...' : taskToEdit ? 'Save Changes' : 'Create Task'}
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Modal Keyframes */}
      <style>{`
        @keyframes modalEnter {
          from {
            opacity: 0;
            transform: scale(0.9);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
      `}</style>
    </div>
  );
};

export default TaskModal;
