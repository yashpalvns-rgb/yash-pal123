import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Layers, Mail, Lock, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return;

    setIsSubmitting(true);
    const res = await login(email, password);
    setIsSubmitting(false);

    if (res.success) {
      navigate('/dashboard');
    }
  };

  // Seed credentials helper for instant copy-pasting
  const handleFillCredentials = (emailStr, passwordStr) => {
    setEmail(emailStr);
    setPassword(passwordStr);
  };

  return (
    <div className="min-h-screen w-screen flex flex-col justify-center items-center p-4 bg-obsidian-950">
      {/* Glow Backdrops */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full bg-brand-500/10 blur-[80px] pointer-events-none z-0" />

      {/* Main card box */}
      <div 
        className="w-full max-w-md rounded-2xl border border-white/5 glass-panel shadow-2xl p-8 z-10 space-y-6"
        style={{ animation: 'cardFade 0.4s ease-out forwards' }}
      >
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center shadow-lg shadow-brand-500/20">
            <Layers className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-xl font-bold text-white tracking-wide mt-2">
            Welcome back to TeamTask
          </h2>
          <p className="text-xs text-slate-400">
            Enter details to access your workspace.
          </p>
        </div>

        {/* Form panel */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email input */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                <Mail className="w-4 h-4" />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. admin@team.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg glass-input text-sm"
              />
            </div>
          </div>

          {/* Password input */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg glass-input text-sm"
              />
            </div>
          </div>

          {/* Submit Trigger */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-2 bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white font-semibold py-2.5 rounded-lg transition-all duration-200 shadow-md shadow-brand-500/10 hover:shadow-brand-500/25 flex items-center justify-center gap-2 text-sm disabled:opacity-50"
          >
            {isSubmitting ? (
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <LogIn className="w-4 h-4" />
                Sign In
              </>
            )}
          </button>
        </form>

        {/* Footer redirection */}
        <p className="text-xs text-center text-slate-400">
          Don't have an account?{' '}
          <Link to="/signup" className="text-brand-400 font-bold hover:text-brand-300 transition-colors">
            Sign Up
          </Link>
        </p>

        {/* Demo Seed Credentials Helper - Highly Professional Touch */}
        <div className="pt-4 border-t border-white/5 space-y-2 bg-white/[0.01] -mx-8 -mb-8 p-6 rounded-b-2xl">
          <p className="text-[10px] font-bold uppercase tracking-wider text-brand-300 text-center">
            💡 Quick Demo Credentials (Click to fill)
          </p>
          <div className="grid grid-cols-2 gap-2 text-[10px]">
            <button
              onClick={() => handleFillCredentials('admin@team.com', 'password123')}
              className="p-2 border border-white/5 hover:border-brand-500/30 rounded bg-black/40 text-left text-slate-300 transition-all hover:bg-black/60"
            >
              <div className="font-bold text-white mb-0.5">Admin Account</div>
              <div className="truncate">admin@team.com</div>
              <div>pw: password123</div>
            </button>
            <button
              onClick={() => handleFillCredentials('sarah@team.com', 'password123')}
              className="p-2 border border-white/5 hover:border-brand-500/30 rounded bg-black/40 text-left text-slate-300 transition-all hover:bg-black/60"
            >
              <div className="font-bold text-white mb-0.5">Member Account</div>
              <div className="truncate">sarah@team.com</div>
              <div>pw: password123</div>
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes cardFade {
          from {
            opacity: 0;
            transform: translateY(15px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
};

export default Login;
