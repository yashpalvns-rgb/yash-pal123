import React, { useEffect, useState } from 'react';
import { Plus, Calendar, Edit2, Trash2, FolderKanban, Users } from 'lucide-react';
import { useProjects } from '../context/ProjectContext';
import { useAuth } from '../context/AuthContext';
import ProjectModal from '../components/ProjectModal';

const Projects = () => {
  const { 
    projects, 
    tasks, 
    loadingProjects, 
    fetchProjects, 
    fetchTasks,
    deleteProject 
  } = useProjects();
  const { user } = useAuth();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [projectToEdit, setProjectToEdit] = useState(null);

  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    fetchProjects();
    fetchTasks(); // Load tasks to calculate progress rates dynamically!
  }, [fetchProjects, fetchTasks]);

  // Dynamic progress calculator helper
  const calculateProgress = (projectId) => {
    const projectTasks = tasks.filter((t) => t.project?._id === projectId);
    if (projectTasks.length === 0) return 0;
    const completed = projectTasks.filter((t) => t.status === 'completed').length;
    return Math.round((completed / projectTasks.length) * 100);
  };

  const handleEditClick = (project, e) => {
    e.stopPropagation(); // Avoid triggering card actions
    setProjectToEdit(project);
    setIsModalOpen(true);
  };

  const handleDeleteClick = async (projectId, projectName, e) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete project "${projectName}"? This will delete ALL associated tasks!`)) {
      await deleteProject(projectId);
    }
  };

  const handleCreateClick = () => {
    setProjectToEdit(null);
    setIsModalOpen(true);
  };

  const getFormattedDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="flex-1 p-6 space-y-6 overflow-y-auto">
      {/* Top action header */}
      <div className="flex items-center justify-between border-b border-white/5 pb-4">
        <div>
          <h2 className="text-base font-bold text-white tracking-wide">
            Active Workspace Project Boards
          </h2>
          <p className="text-xs text-slate-400">
            Monitor deadlines, task completion rates, and team assignments.
          </p>
        </div>

        {/* Floating Add Project CTA */}
        {isAdmin && (
          <button
            onClick={handleCreateClick}
            className="btn-primary text-xs px-4 py-2.5"
          >
            <Plus className="w-4 h-4 shrink-0" />
            Create Project
          </button>
        )}
      </div>

      {/* Projects roster grid */}
      {loadingProjects ? (
        <div className="flex-1 flex items-center justify-center p-12">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-xs text-slate-500 font-semibold tracking-wider uppercase">Loading projects...</p>
          </div>
        </div>
      ) : projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 border border-dashed border-white/5 rounded-2xl bg-obsidian-900/10">
          <FolderKanban className="w-12 h-12 mb-3 text-slate-600 opacity-60 animate-bounce" />
          <h3 className="font-bold text-white tracking-wide text-sm">No Active Projects</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm text-center">
            {isAdmin 
              ? 'Get started by creating your first collaborative workspace board.' 
              : 'You are not assigned to any projects currently. Contact your administrator.'
            }
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {projects.map((project) => {
            const progress = calculateProgress(project._id);
            return (
              <div
                key={project._id}
                className="rounded-2xl border border-white/5 glass-panel glass-panel-hover p-6 flex flex-col justify-between shadow-xl min-h-[250px] relative group"
              >
                <div>
                  {/* Title & Edit Actions */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <h3 className="text-base font-bold text-white group-hover:text-brand-300 transition-colors leading-snug line-clamp-1">
                      {project.name}
                    </h3>
                    
                    {/* Admin Action Tools */}
                    {isAdmin && (
                      <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <button
                          onClick={(e) => handleEditClick(project, e)}
                          title="Edit Settings"
                          className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-white/5"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => handleDeleteClick(project._id, project.name, e)}
                          title="Delete Project"
                          className="p-1.5 text-slate-400 hover:text-accent-danger rounded hover:bg-white/5"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Description */}
                  {project.description && (
                    <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed mb-6">
                      {project.description}
                    </p>
                  )}
                </div>

                {/* Progress, Deadline & Team members */}
                <div className="space-y-4 pt-4 border-t border-white/5 shrink-0">
                  {/* Progress Bar Widget */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase tracking-wide">
                      <span>Board Completion</span>
                      <span className="text-white">{progress}%</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-white/5 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-brand-500 to-brand-300 transition-all duration-500 ease-out shadow-[0_0_8px_rgba(139,92,246,0.3)]"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  {/* Deadline & Team Row */}
                  <div className="flex items-center justify-between gap-4">
                    {/* Due Date Indicator */}
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
                      <Calendar className="w-3.5 h-3.5 text-brand-400" />
                      <span>{getFormattedDate(project.deadline)}</span>
                    </div>

                    {/* Team Members Initials Stack */}
                    <div className="flex -space-x-2 overflow-hidden items-center">
                      {project.members?.slice(0, 3).map((member) => (
                        <div
                          key={member._id}
                          className="inline-block h-6.5 w-6.5 rounded-full ring-2 ring-obsidian-900 flex items-center justify-center font-bold text-[9px] text-white shrink-0"
                          style={{ backgroundColor: member.avatarColor || '#8b5cf6' }}
                          title={member.name}
                        >
                          {member.name.charAt(0).toUpperCase()}
                        </div>
                      ))}
                      {project.members?.length > 3 && (
                        <div className="inline-block h-6.5 w-6.5 rounded-full ring-2 ring-obsidian-900 bg-white/5 border border-white/5 flex items-center justify-center font-bold text-[9px] text-slate-350 shrink-0">
                          +{project.members.length - 3}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Editor Project Modal Mounting */}
      <ProjectModal
        isOpen={isModalOpen}
        projectToEdit={projectToEdit}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
};

export default Projects;
