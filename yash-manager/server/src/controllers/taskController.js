const Task = require('../models/Task');
const Project = require('../models/Project');
const User = require('../models/User');
const ActivityLog = require('../models/ActivityLog');

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Private/Admin
exports.createTask = async (req, res, next) => {
  try {
    const { title, description, priority, dueDate, project, assignedTo } = req.body;

    // Check project exists
    const targetProject = await Project.findById(project);
    if (!targetProject) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    // Check assignee exists
    const assignee = await User.findById(assignedTo);
    if (!assignee) {
      return res.status(404).json({ success: false, message: 'Assigned user not found' });
    }

    const task = await Task.create({
      title,
      description,
      priority: priority || 'medium',
      dueDate,
      project,
      assignedTo,
      createdBy: req.user._id,
    });

    // Populate the newly created task
    const populatedTask = await Task.findById(task._id)
      .populate('project', 'name')
      .populate('assignedTo', 'name email avatarColor')
      .populate('createdBy', 'name');

    // Log Activity
    await ActivityLog.create({
      user: req.user._id,
      action: `created task "${title}" and assigned it to ${assignee.name}`,
      project: project,
      task: task._id,
    });

    res.status(201).json({
      success: true,
      data: populatedTask,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get tasks with optional query filters (project, status, priority, search)
// @route   GET /api/tasks
// @access  Private
exports.getTasks = async (req, res, next) => {
  try {
    const { project, status, priority, search } = req.query;
    let filter = {};

    // 1. Project boundary and Role scoping
    if (req.user.role !== 'admin') {
      // Find projects the user belongs to
      const userProjects = await Project.find({
        $or: [{ owner: req.user._id }, { members: req.user._id }],
      }).select('_id');
      const projectIds = userProjects.map((p) => p._id);

      // Scoped: User can only see tasks of projects they are members of, OR tasks explicitly assigned to them
      filter.$or = [
        { project: { $in: projectIds } },
        { assignedTo: req.user._id }
      ];
    }

    // 2. Extra query filters
    if (project) {
      // If scoped already, ensure requested project is in scope
      if (filter.$or) {
        filter = {
          $and: [
            { project: project },
            { $or: filter.$or }
          ]
        };
      } else {
        filter.project = project;
      }
    }

    // Initialize an $and array if we already have conditions (like from scoped member boundary)
    const extraConditions = [];

    if (status) {
      extraConditions.push({ status });
    }
    if (priority) {
      extraConditions.push({ priority });
    }
    if (search) {
      extraConditions.push({
        $or: [
          { title: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
        ],
      });
    }

    if (extraConditions.length > 0) {
      if (filter.$and) {
        filter.$and.push(...extraConditions);
      } else if (filter.$or) {
        // If there's an existing $or from scoping, nest it together in $and
        const scopedOr = filter.$or;
        delete filter.$or;
        filter.$and = [{ $or: scopedOr }, ...extraConditions];
      } else {
        // Simple filter additions
        extraConditions.forEach(cond => {
          const key = Object.keys(cond)[0];
          filter[key] = cond[key];
        });
      }
    }

    const tasks = await Task.find(filter)
      .populate('project', 'name description')
      .populate('assignedTo', 'name email avatarColor')
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single task details
// @route   GET /api/tasks/:id
// @access  Private
exports.getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('project', 'name description')
      .populate('assignedTo', 'name email avatarColor')
      .populate('createdBy', 'name');

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    // Scoped check: Member must be part of project or assigned user
    if (req.user.role !== 'admin') {
      const project = await Project.findById(task.project);
      const isMember = project.members.some((m) => m.toString() === req.user._id.toString());
      const isOwner = project.owner.toString() === req.user._id.toString();
      const isAssignee = task.assignedTo._id.toString() === req.user._id.toString();

      if (!isMember && !isOwner && !isAssignee) {
        return res.status(403).json({ success: false, message: 'Access denied to this task' });
      }
    }

    res.status(200).json({
      success: true,
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update task details (Admin fully, Member status only)
// @route   PUT /api/tasks/:id
// @access  Private
exports.updateTask = async (req, res, next) => {
  try {
    let task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    // Role verification scoping
    if (req.user.role !== 'admin') {
      // Members can only update the STATUS field of their assigned tasks or tasks in projects they belong to
      const project = await Project.findById(task.project);
      const isMember = project.members.some((m) => m.toString() === req.user._id.toString());
      const isAssignee = task.assignedTo.toString() === req.user._id.toString();

      if (!isMember && !isAssignee) {
        return res.status(403).json({ success: false, message: 'Access denied to modify this task' });
      }

      // Restrict fields - Members can ONLY change status!
      const allowedUpdates = ['status'];
      const updates = Object.keys(req.body);
      const isValidOperation = updates.every((update) => allowedUpdates.includes(update));

      if (!isValidOperation) {
        return res.status(403).json({
          success: false,
          message: 'Members are only authorized to update the task status column',
        });
      }
    }

    // Perform update
    const oldStatus = task.status;
    task = await Task.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate('project', 'name')
      .populate('assignedTo', 'name email avatarColor')
      .populate('createdBy', 'name');

    // Log Activity
    let logMessage = `updated task "${task.title}"`;
    if (req.body.status && req.body.status !== oldStatus) {
      logMessage = `moved task "${task.title}" from "${oldStatus}" to "${task.status}"`;
    }

    await ActivityLog.create({
      user: req.user._id,
      action: logMessage,
      project: task.project._id,
      task: task._id,
    });

    res.status(200).json({
      success: true,
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private/Admin
exports.deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const taskTitle = task.title;
    const projectId = task.project;

    await task.deleteOne();

    // Log Activity
    await ActivityLog.create({
      user: req.user._id,
      action: `deleted task "${taskTitle}"`,
      project: projectId,
    });

    res.status(200).json({
      success: true,
      message: 'Task successfully deleted',
    });
  } catch (error) {
    next(error);
  }
};
