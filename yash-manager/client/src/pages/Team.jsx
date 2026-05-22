import React, { useEffect, useState } from 'react';
import { Mail, Search, Shield, Briefcase, CheckSquare, Layers } from 'lucide-react';
import { useProjects } from '../context/ProjectContext';

const Team = () => {
  const { 
    teamMembers, 
    projects, 
    tasks, 
    loadingMembers, 
    fetchTeamMembers, 
    fetchProjects, 
    fetchTasks 
  } = useProjects();

  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchTeamMembers();
    fetchProjects();
    fetchTasks();
  }, [fetchTeamMembers, fetchProjects, fetchTasks]);

  // Dynamic project count calculator
  const getProjectCount = (memberId) => {
    return projects.filter((p) =>
      p.owner?._id === memberId || p.members?.some((m) => m._id === memberId)
    ).length;
  };

  // Dynamic assigned tasks counter
  const getTaskCount = (memberId) => {
    return tasks.filter((t) => t.assignedTo?._id === memberId).length;
  };

  // Filtered members list
  const filteredMembers = teamMembers.filter(
    (member) =>
      member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex-1 p-6 space-y-6 overflow-y-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
        <div>
          <h2 className="text-base font-bold text-white tracking-wide">
            Workspace Collaborators
          </h2>
          <p className="text-xs text-slate-400">
            View details, roles, and load indicators for team members.
          </p>
        </div>

        {/* Search Input bar */}
        <div className="relative w-full sm:w-64">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search name or email..."
            className="w-full pl-10 pr-4 py-2.5 rounded-lg glass-input text-xs font-semibold"
          />
        </div>
      </div>

      {/* Team cards grid */}
      {loadingMembers ? (
        <div className="flex-1 flex items-center justify-center p-12">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-xs text-slate-500 font-semibold tracking-wider uppercase">Loading Roster...</p>
          </div>
        </div>
      ) : filteredMembers.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 border border-dashed border-white/5 rounded-2xl bg-obsidian-900/10">
          <Layers className="w-12 h-12 mb-3 text-slate-600 opacity-60 animate-pulse" />
          <h3 className="font-bold text-white tracking-wide text-sm">No Members Found</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm text-center">
            No workspace developers match your query parameters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredMembers.map((member) => {
            const projectCount = getProjectCount(member._id);
            const taskCount = getTaskCount(member._id);
            const isAdmin = member.role === 'admin';

            return (
              <div
                key={member._id}
                className="rounded-2xl border border-white/5 glass-panel glass-panel-hover p-6 flex flex-col justify-between shadow-xl min-h-[220px]"
              >
                {/* Header: Avatar, Name & Role */}
                <div className="flex items-start gap-4">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center font-bold text-base text-white shrink-0 shadow-lg"
                    style={{ backgroundColor: member.avatarColor || '#8b5cf6' }}
                  >
                    {member.name.charAt(0).toUpperCase()}
                  </div>

                  <div className="space-y-1.5 min-w-0">
                    <h3 className="text-sm font-bold text-white truncate leading-none">
                      {member.name}
                    </h3>
                    <div className="flex items-center gap-1.5 text-xs text-slate-400">
                      <Mail className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      <span className="truncate leading-none font-medium">{member.email}</span>
                    </div>
                    {/* Role Pill badge */}
                    <div className="pt-0.5">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider border ${
                        isAdmin
                          ? 'bg-brand-500/10 text-brand-300 border-brand-500/20'
                          : 'bg-white/5 text-slate-400 border-white/5'
                      }`}>
                        <Shield className="w-2.5 h-2.5 shrink-0" />
                        {member.role}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Footer Metrics Row */}
                <div className="grid grid-cols-2 gap-4 mt-6 pt-4 border-t border-white/5 shrink-0 text-center">
                  {/* Metric: Joined Projects */}
                  <div className="flex flex-col items-center justify-center p-2 rounded-xl border border-white/[0.02] bg-white/[0.01]">
                    <Briefcase className="w-4 h-4 text-brand-400 mb-1" />
                    <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider text-[9px]">Projects</span>
                    <span className="text-sm font-black text-white mt-0.5">{projectCount}</span>
                  </div>

                  {/* Metric: Assigned Tasks */}
                  <div className="flex flex-col items-center justify-center p-2 rounded-xl border border-white/[0.02] bg-white/[0.01]">
                    <CheckSquare className="w-4 h-4 text-accent-info mb-1" />
                    <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider text-[9px]">Assigned Tasks</span>
                    <span className="text-sm font-black text-white mt-0.5">{taskCount}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Team;
