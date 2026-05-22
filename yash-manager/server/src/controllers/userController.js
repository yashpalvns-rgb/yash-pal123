const User = require('../models/User');
const Project = require('../models/Project');
const Task = require('../models/Task');
const ActivityLog = require('../models/ActivityLog');

// @desc    Get all users in the system (useful for assignees dropdown)
// @route   GET /api/users
// @access  Private
exports.getUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ name: 1 });
    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Activity Logs (scoped by access permissions)
// @route   GET /api/users/activities
// @access  Private
exports.getActivityLogs = async (req, res, next) => {
  try {
    let filter = {};

    if (req.user.role !== 'admin') {
      // Members only see activity logs related to projects they belong to
      const userProjects = await Project.find({
        $or: [{ owner: req.user._id }, { members: req.user._id }],
      }).select('_id');
      const projectIds = userProjects.map((p) => p._id);

      filter = { project: { $in: projectIds } };
    }

    const logs = await ActivityLog.find(filter)
      .populate('user', 'name email avatarColor role')
      .populate('project', 'name')
      .populate('task', 'title')
      .sort({ timestamp: -1 })
      .limit(30);

    res.status(200).json({
      success: true,
      data: logs,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Dashboard aggregations & KPIs in a single request
// @route   GET /api/users/dashboard
// @access  Private
exports.getDashboardAnalytics = async (req, res, next) => {
  try {
    let taskFilter = {};
    let projectFilter = {};

    if (req.user.role !== 'admin') {
      // Scope to user's projects & tasks
      const userProjects = await Project.find({
        $or: [{ owner: req.user._id }, { members: req.user._id }],
      }).select('_id');
      const projectIds = userProjects.map((p) => p._id);

      projectFilter = { _id: { $in: projectIds } };
      taskFilter = {
        $or: [
          { project: { $in: projectIds } },
          { assignedTo: req.user._id }
        ]
      };
    }

    // 1. Core KPIs
    const totalProjects = await Project.countDocuments(projectFilter);
    const totalTasks = await Task.countDocuments(taskFilter);
    
    // Status distributions
    const todoTasks = await Task.countDocuments({ ...taskFilter, status: 'todo' });
    const inProgressTasks = await Task.countDocuments({ ...taskFilter, status: 'in-progress' });
    const completedTasks = await Task.countDocuments({ ...taskFilter, status: 'completed' });
    
    // Overdue calculations
    const today = new Date();
    const overdueTasks = await Task.countDocuments({
      ...taskFilter,
      status: { $ne: 'completed' },
      dueDate: { $lt: today },
    });

    // 2. Priority breakdowns
    const lowPriority = await Task.countDocuments({ ...taskFilter, priority: 'low' });
    const mediumPriority = await Task.countDocuments({ ...taskFilter, priority: 'medium' });
    const highPriority = await Task.countDocuments({ ...taskFilter, priority: 'high' });

    // 3. User distribution (for admins, show total member counts)
    const totalUsers = await User.countDocuments();

    // 4. Activity Logs (scoped)
    let logsFilter = {};
    if (req.user.role !== 'admin') {
      const userProjects = await Project.find({
        $or: [{ owner: req.user._id }, { members: req.user._id }],
      }).select('_id');
      const projectIds = userProjects.map((p) => p._id);
      logsFilter = { project: { $in: projectIds } };
    }
    const recentActivity = await ActivityLog.find(logsFilter)
      .populate('user', 'name email avatarColor role')
      .populate('project', 'name')
      .populate('task', 'title')
      .sort({ timestamp: -1 })
      .limit(8);

    // 5. Build dynamic monthly task completion stats (for Recharts)
    // We'll calculate task volumes by status to send to Recharts
    const dashboardStats = {
      kpis: {
        totalProjects,
        totalTasks,
        todoTasks,
        inProgressTasks,
        completedTasks,
        pendingTasks: todoTasks + inProgressTasks,
        overdueTasks,
        totalUsers: req.user.role === 'admin' ? totalUsers : null,
      },
      priorities: [
        { name: 'Low Priority', value: lowPriority, color: '#10b981' },
        { name: 'Medium Priority', value: mediumPriority, color: '#f59e0b' },
        { name: 'High Priority', value: highPriority, color: '#ef4444' },
      ],
      statuses: [
        { name: 'To Do', value: todoTasks, color: '#3b82f6' },
        { name: 'In Progress', value: inProgressTasks, color: '#f59e0b' },
        { name: 'Completed', value: completedTasks, color: '#10b981' },
      ],
      recentActivity,
    };

    res.status(200).json({
      success: true,
      data: dashboardStats,
    });
  } catch (error) {
    next(error);
  }
};
