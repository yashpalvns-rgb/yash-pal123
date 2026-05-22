import React from 'react';
import { Calendar, AlertCircle } from 'lucide-react';

const TaskCard = ({ task, onClick }) => {
  
  // Priority Tag Styling Helpers
  const getPriorityStyle = (priority) => {
    switch (priority) {
      case 'high':
        return 'bg-accent-danger/10 text-accent-danger border-accent-danger/20';
      case 'medium':
        return 'bg-accent-warning/10 text-accent-warning border-accent-warning/20';
      case 'low':
      default:
        return 'bg-accent-success/10 text-accent-success border-accent-success/20';
    }
  };

  // Due Date Checks (overdue if dueDate is past today and task is not completed)
  const isOverdue = () => {
    if (task.status === 'completed') return false;
    return new Date(task.dueDate) < new Date().setHours(0, 0, 0, 0);
  };

  const getFormattedDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  // HTML5 Drag Handlers
  const handleDragStart = (e) => {
    e.dataTransfer.setData('taskId', task._id);
    e.dataTransfer.effectAllowed = 'move';
    
    // Smooth custom drag ghost scaling
    const target = e.currentTarget;
    target.style.opacity = '0.4';
  };

  const handleDragEnd = (e) => {
    e.currentTarget.style.opacity = '1';
  };

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onClick={() => onClick(task)}
      className="p-4 rounded-xl border border-white/5 bg-obsidian-900/60 backdrop-blur-sm shadow-lg hover:border-brand-500/30 transition-all duration-200 cursor-grab active:cursor-grabbing group hover:-translate-y-0.5"
    >
      {/* Top Meta Details (Project Pill + Priority) */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold text-slate-400 bg-white/5 border border-white/5 truncate max-w-[120px]">
          {task.project?.name}
        </span>
        <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider border ${getPriorityStyle(task.priority)}`}>
          {task.priority}
        </span>
      </div>

      {/* Task Content */}
      <h4 className="text-sm font-bold text-white group-hover:text-brand-300 transition-colors line-clamp-1 mb-1">
        {task.title}
      </h4>
      {task.description && (
        <p className="text-xs text-slate-400 line-clamp-2 mb-4 leading-relaxed">
          {task.description}
        </p>
      )}

      {/* Footer Info (Assignee Initials + Due Date) */}
      <div className="flex items-center justify-between gap-4 pt-3 border-t border-white/5 shrink-0">
        {/* Due Date Indicator */}
        <div className={`flex items-center gap-1.5 text-[11px] font-semibold tracking-wide ${
          isOverdue() 
            ? 'text-accent-danger animate-pulse' 
            : 'text-slate-400'
        }`}>
          {isOverdue() ? (
            <AlertCircle className="w-3.5 h-3.5" />
          ) : (
            <Calendar className="w-3.5 h-3.5 text-brand-400" />
          )}
          <span>{getFormattedDate(task.dueDate)}</span>
          {isOverdue() && <span className="text-[9px] font-bold uppercase leading-none">(Overdue)</span>}
        </div>

        {/* User avatar init */}
        <div className="flex items-center gap-2">
          <span className="hidden xl:inline text-[10px] text-slate-400 font-medium">
            {task.assignedTo?.name?.split(' ')[0]}
          </span>
          <div
            className="w-6 h-6 rounded-full flex items-center justify-center font-bold text-[10px] text-white shadow"
            style={{ backgroundColor: task.assignedTo?.avatarColor || '#8b5cf6' }}
            title={task.assignedTo?.name}
          >
            {task.assignedTo?.name?.charAt(0).toUpperCase()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
