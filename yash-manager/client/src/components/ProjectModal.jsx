import React, { useState, useEffect } from 'react';
import { X, Check } from 'lucide-react';
import { useProjects } from '../context/ProjectContext';

const ProjectModal = ({ isOpen, onClose, projectToEdit = null }) => {
  const { createProject, updateProject, teamMembers, fetchTeamMembers } = useProjects();
  
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch users list on open
  useEffect(() => {
    if (isOpen) {
      fetchTeamMembers();
    }
  }, [isOpen, fetchTeamMembers]);

  // Load project values if editing
  useEffect(() => {
    if (projectToEdit) {
      setName(projectToEdit.name || '');
      setDescription(projectToEdit.description || '');
      // Format ISO date to yyyy-MM-dd
      if (projectToEdit.deadline) {
        setDeadline(new Date(projectToEdit.deadline).toISOString().split('T')[0]);
      }
      setSelectedMembers(projectToEdit.members?.map((m) => m._id) || []);
    } else {
      setName('');
      setDescription('');
      setDeadline('');
      setSelectedMembers([]);
    }
  }, [projectToEdit, isOpen]);

  if (!isOpen) return null;

  const handleMemberToggle = (memberId) => {
    setSelectedMembers((prev) =>
      prev.includes(memberId)
        ? prev.filter((id) => id !== memberId)
        : [...prev, memberId]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !deadline) return;

    setIsSubmitting(true);
    const projectData = {
      name,
      description,
      deadline,
      members: selectedMembers,
    };

    let result;
    if (projectToEdit) {
      result = await updateProject(projectToEdit._id, projectData);
    } else {
      result = await createProject(projectData);
    }

    setIsSubmitting(false);
    if (result.success) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div 
        className="w-full max-w-lg rounded-2xl border border-white/5 glass-panel shadow-2xl overflow-hidden transform transition-all duration-300 scale-100"
        style={{ animation: 'modalEnter 0.25s ease-out forwards' }}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/5 bg-white/[0.02]">
          <h3 className="text-base font-bold text-white tracking-wide">
            {projectToEdit ? 'Edit Project Settings' : 'Create New Project'}
          </h3>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded-lg transition-colors hover:bg-white/5"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body / Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Project Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Project Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Acme Redesign"
              className="w-full px-4 py-2.5 rounded-lg glass-input text-sm"
            />
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief summary of project scope, timelines, goals..."
              className="w-full px-4 py-2.5 rounded-lg glass-input text-sm resize-none"
            />
          </div>

          {/* Deadline */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Target Deadline
            </label>
            <input
              type="date"
              required
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg glass-input text-sm"
            />
          </div>

          {/* Project Members Multi-Select */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Assign Team Members
            </label>
            <div className="max-h-36 overflow-y-auto rounded-lg border border-white/5 bg-black/30 p-2 space-y-1">
              {teamMembers.length === 0 ? (
                <p className="text-xs text-slate-500 p-2 italic text-center">Loading team Roster...</p>
              ) : (
                teamMembers
                  .filter((m) => m.role !== 'admin') // Admins don't need selection (owners by default)
                  .map((member) => {
                    const isSelected = selectedMembers.includes(member._id);
                    return (
                      <div
                        key={member._id}
                        onClick={() => handleMemberToggle(member._id)}
                        className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-brand-500/10 text-white border border-brand-500/25'
                            : 'hover:bg-white/[0.02] text-slate-400 border border-transparent'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 text-xs">
                          {/* Round Initials Tag */}
                          <div
                            className="w-6 h-6 rounded-full flex items-center justify-center font-bold text-white"
                            style={{ backgroundColor: member.avatarColor }}
                          >
                            {member.name.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-semibold">{member.name}</span>
                        </div>
                        {isSelected && <Check className="w-4 h-4 text-brand-400 shrink-0" />}
                      </div>
                    );
                  })
              )}
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/5">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary text-xs px-4 py-2.5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary text-xs px-4 py-2.5"
            >
              {isSubmitting ? 'Saving...' : projectToEdit ? 'Save Changes' : 'Create Project'}
            </button>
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

export default ProjectModal;
