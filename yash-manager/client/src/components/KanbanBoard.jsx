import React, { useState } from 'react';
import { ClipboardList, RefreshCw, Circle } from 'lucide-react';
import TaskCard from './TaskCard';
import { useProjects } from '../context/ProjectContext';

const KanbanBoard = ({ tasks, onTaskClick }) => {
  const { updateTask } = useProjects();
  const [activeOverColumn, setActiveOverColumn] = useState(null);

  const columns = [
    { id: 'todo', title: 'To Do', color: 'border-t-brand-400', indicator: 'bg-brand-400' },
    { id: 'in-progress', title: 'In Progress', color: 'border-t-accent-warning', indicator: 'bg-accent-warning' },
    { id: 'completed', title: 'Completed', color: 'border-t-accent-success', indicator: 'bg-accent-success' },
  ];

  // Filters tasks for specific status
  const getTasksByStatus = (status) => {
    return tasks.filter((task) => task.status === status);
  };

  // HTML5 Drag Event Hooks
  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDragEnter = (e, columnId) => {
    e.preventDefault();
    setActiveOverColumn(columnId);
  };

  const handleDragLeave = () => {
    setActiveOverColumn(null);
  };

  const handleDrop = async (e, targetStatus) => {
    e.preventDefault();
    setActiveOverColumn(null);

    const taskId = e.dataTransfer.getData('taskId');
    if (!taskId) return;

    // Trigger context PUT update
    await updateTask(taskId, { status: targetStatus });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start h-full">
      {columns.map((col) => {
        const columnTasks = getTasksByStatus(col.id);
        const isDraggingOver = activeOverColumn === col.id;

        return (
          <div
            key={col.id}
            onDragOver={handleDragOver}
            onDragEnter={(e) => handleDragEnter(e, col.id)}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, col.id)}
            className={`flex flex-col max-h-[80vh] rounded-2xl border border-white/5 bg-obsidian-900/20 backdrop-blur-md transition-all duration-300 ${
              isDraggingOver
                ? 'border-brand-500 bg-brand-500/5 shadow-neon scale-[1.01]'
                : 'shadow-2xl'
            }`}
          >
            {/* Column Header */}
            <div className={`p-4 border-t-4 ${col.color} border-b border-white/5 bg-white/[0.01] rounded-t-2xl flex items-center justify-between shrink-0`}>
              <div className="flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full ${col.indicator} shadow`} />
                <h3 className="font-bold text-white text-sm tracking-wide">
                  {col.title}
                </h3>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/5 text-[10px] font-bold text-slate-400">
                {columnTasks.length}
              </span>
            </div>

            {/* Task Stream Container */}
            <div className="flex-1 p-4 space-y-3.5 overflow-y-auto min-h-[400px]">
              {columnTasks.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center py-12 text-slate-500 border border-dashed border-white/5 rounded-xl bg-black/10">
                  <ClipboardList className="w-8 h-8 mb-2 text-slate-600 opacity-60" />
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    No tasks here
                  </p>
                </div>
              ) : (
                columnTasks.map((task) => (
                  <TaskCard
                    key={task._id}
                    task={task}
                    onClick={onTaskClick}
                  />
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default KanbanBoard;
