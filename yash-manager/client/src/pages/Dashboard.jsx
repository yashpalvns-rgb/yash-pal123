import React, { useEffect } from 'react';
import { 
  Clipboard, 
  CheckCircle, 
  Hourglass, 
  AlertTriangle, 
  ArrowUpRight, 
  History,
  FolderOpen
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend 
} from 'recharts';
import { useProjects } from '../context/ProjectContext';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { dashboardStats, loadingDashboard, fetchDashboardStats } = useProjects();
  const { user } = useAuth();

  useEffect(() => {
    fetchDashboardStats();
  }, [fetchDashboardStats]);

  if (loadingDashboard || !dashboardStats) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs text-slate-500 font-semibold tracking-wider uppercase">Loading Analytics...</p>
        </div>
      </div>
    );
  }

  const { kpis, priorities, statuses, recentActivity } = dashboardStats;

  // KPI Widget Config
  const cards = [
    {
      title: 'Total Active Projects',
      value: kpis.totalProjects,
      icon: FolderOpen,
      color: 'text-brand-400 bg-brand-500/10 border-brand-500/20',
    },
    {
      title: 'Total Scoped Tasks',
      value: kpis.totalTasks,
      icon: Clipboard,
      color: 'text-accent-info bg-accent-info/10 border-accent-info/20',
    },
    {
      title: 'Completed Actions',
      value: kpis.completedTasks,
      icon: CheckCircle,
      color: 'text-accent-success bg-accent-success/10 border-accent-success/20',
    },
    {
      title: 'Overdue Milestones',
      value: kpis.overdueTasks,
      icon: AlertTriangle,
      color: kpis.overdueTasks > 0 ? 'text-accent-danger bg-accent-danger/10 border-accent-danger/20 animate-pulse' : 'text-slate-400 bg-white/5 border-white/5',
    },
  ];

  // Tooltip custom styling
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="p-3 border border-white/10 rounded-lg bg-obsidian-950/90 backdrop-blur shadow-2xl text-xs font-semibold text-white">
          <p className="label">{`${payload[0].name} : ${payload[0].value} tasks`}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="flex-1 p-6 space-y-6 overflow-y-auto">
      {/* Dynamic Grid: KPI widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {cards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div
              key={i}
              className="p-5 rounded-2xl border border-white/5 glass-panel flex items-center justify-between shadow-lg"
            >
              <div className="space-y-1">
                <p className="text-xs font-semibold text-slate-400 tracking-wide">
                  {card.title}
                </p>
                <h3 className="text-2xl font-black text-white">
                  {card.value}
                </h3>
              </div>
              <div className={`p-3 rounded-xl border ${card.color}`}>
                <Icon className="w-5 h-5 shrink-0" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Grid: Recharts Analytical graphs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Priority Breakdown (Pie Donut Chart) */}
        <div className="p-6 rounded-2xl border border-white/5 glass-panel flex flex-col justify-between shadow-2xl min-h-[360px]">
          <h3 className="text-sm font-bold text-white tracking-wide border-b border-white/5 pb-3">
            Task Prioritization Rates
          </h3>
          <div className="flex-1 flex flex-col sm:flex-row items-center justify-center gap-6 mt-4">
            <div className="w-full h-[180px] max-w-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={priorities.filter(p => p.value > 0)}
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {priorities.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            
            {/* Custom Legend */}
            <div className="space-y-2 shrink-0">
              {priorities.map((item, i) => (
                <div key={i} className="flex items-center gap-2.5 text-xs">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                  <span className="font-semibold text-slate-350">{item.name}</span>
                  <span className="font-black text-white">({item.value})</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Workflow Stream Counts (Bar Chart) */}
        <div className="p-6 rounded-2xl border border-white/5 glass-panel flex flex-col justify-between shadow-2xl min-h-[360px]">
          <h3 className="text-sm font-bold text-white tracking-wide border-b border-white/5 pb-3">
            Workflow Progression Pipeline
          </h3>
          <div className="flex-1 h-[220px] mt-6 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statuses} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {statuses.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Grid: Lower details (Activity logs feeds) */}
      <div className="p-6 rounded-2xl border border-white/5 glass-panel shadow-2xl">
        <div className="flex items-center gap-2 mb-4 border-b border-white/5 pb-3">
          <History className="w-4 h-4 text-brand-400" />
          <h3 className="text-sm font-bold text-white tracking-wide">
            Recent Collaborative Workspace Activities
          </h3>
        </div>
        
        <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1">
          {recentActivity.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 italic text-center">No collaborative activity logged yet.</p>
          ) : (
            recentActivity.map((log) => {
              const date = new Date(log.timestamp);
              const formattedTime = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
              return (
                <div
                  key={log._id}
                  className="flex items-start justify-between gap-4 p-3 rounded-xl border border-white/[0.02] bg-white/[0.01] hover:bg-white/[0.02] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    {/* User Init Badge */}
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs text-white shrink-0 shadow"
                      style={{ backgroundColor: log.user?.avatarColor || '#8b5cf6' }}
                    >
                      {log.user?.name?.charAt(0).toUpperCase()}
                    </div>
                    <div className="text-xs font-semibold">
                      <span className="text-white">{log.user?.name || 'Someone'}</span>{' '}
                      <span className="text-slate-400 font-medium">{log.action}</span>
                      {log.project && (
                        <span className="text-brand-300 font-bold"> in {log.project.name}</span>
                      )}
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-500 shrink-0 font-semibold tracking-wider">
                    {formattedTime}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
