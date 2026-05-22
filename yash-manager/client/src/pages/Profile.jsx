import React, { useState } from 'react';
import { Shield, Key, User, Mail, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const { addToast } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name) return;

    if (password && password !== confirmPassword) {
      return addToast('Passwords do not match!', 'warning');
    }

    setIsSubmitting(true);
    const res = await updateProfile(name, password);
    setIsSubmitting(false);

    if (res.success) {
      setPassword('');
      setConfirmPassword('');
    }
  };

  return (
    <div className="flex-1 p-6 max-w-4xl mx-auto space-y-6 overflow-y-auto w-full">
      {/* Header title */}
      <div className="border-b border-white/5 pb-4">
        <h2 className="text-base font-bold text-white tracking-wide">
          My Account Settings
        </h2>
        <p className="text-xs text-slate-400">
          Review profile details, update display names, and adjust security passwords.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Side: Profile Summary Badge card */}
        <div className="p-6 rounded-2xl border border-white/5 glass-panel flex flex-col items-center justify-center text-center shadow-xl space-y-4">
          <div
            className="w-20 h-20 rounded-2xl flex items-center justify-center font-bold text-3xl text-white shadow-2xl ring-4 ring-white/5 animate-pulse"
            style={{ backgroundColor: user?.avatarColor || '#8b5cf6' }}
          >
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          
          <div className="space-y-1">
            <h3 className="text-base font-bold text-white leading-tight">{user?.name}</h3>
            <p className="text-xs text-slate-400 font-medium">{user?.email}</p>
          </div>

          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-white/5 text-slate-400 border border-white/5">
            <Shield className="w-3.5 h-3.5" />
            {user?.role}
          </span>
        </div>

        {/* Right Side: Account Customizer Forms */}
        <div className="md:col-span-2 p-6 rounded-2xl border border-white/5 glass-panel shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-5">
            
            {/* Display Name Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-brand-400 shrink-0" />
                Display Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full Name"
                className="w-full px-4 py-2.5 rounded-lg glass-input text-sm"
              />
            </div>

            {/* Email (Read Only - Lock style) */}
            <div className="space-y-1.5 opacity-60">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                Registered Email (Cannot be modified)
              </label>
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="w-full px-4 py-2.5 rounded-lg glass-input text-sm cursor-not-allowed bg-black/40 border-white/5"
              />
            </div>

            {/* Password Security Adjustments */}
            <div className="pt-4 border-t border-white/5 space-y-4">
              <h4 className="text-xs font-bold text-slate-350 tracking-wide uppercase flex items-center gap-1.5">
                <Key className="w-4 h-4 text-brand-400 shrink-0" />
                Change Password (Leave blank to keep current)
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* New Password */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                    New Password
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="New password"
                    className="w-full px-4 py-2.5 rounded-lg glass-input text-sm"
                  />
                </div>

                {/* Confirm Password */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm password"
                    className="w-full px-4 py-2.5 rounded-lg glass-input text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Form actions */}
            <div className="flex items-center justify-end pt-4 border-t border-white/5">
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary text-xs px-4 py-2.5"
              >
                {isSubmitting ? (
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Save Settings
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
