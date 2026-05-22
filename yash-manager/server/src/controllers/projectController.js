const Project = require('../models/Project');
const Task = require('../models/Task');
const ActivityLog = require('../models/ActivityLog');

// @desc    Create a new project
// @route   POST /api/projects
// @access  Private/Admin
exports.createProject = async (req, res, next) => {
  try {
    const { name, description, deadline, members } = req.body;

    const project = await Project.create({
      name,
      description,
      deadline,
      owner: req.user._id,
      members: members || [],
    });

    // Log Activity
    await ActivityLog.create({
      user: req.user._id,
      action: `created project "${name}"`,
      project: project._id,
    });

    res.status(201).json({
      success: true,
      data: project,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all projects (scoped by role)
// @route   GET /api/projects
// @access  Private
exports.getProjects = async (req, res, next) => {
  try {
    let query;

    if (req.user.role === 'admin') {
      // Admins see all projects
      query = Project.find().populate('owner', 'name email avatarColor').populate('members', 'name email avatarColor');
    } else {
      // Members see only projects they belong to
      query = Project.find({
        $or: [{ owner: req.user._id }, { members: req.user._id }],
      })
        .populate('owner', 'name email avatarColor')
        .populate('members', 'name email avatarColor');
    }

    const projects = await query.sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: projects.length,
      data: projects,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single project
// @route   GET /api/projects/:id
// @access  Private
exports.getProjectById = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('owner', 'name email avatarColor')
      .populate('members', 'name email avatarColor');

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    // Permission check: Admins can see all, Members must be a member of the project
    if (
      req.user.role !== 'admin' &&
      project.owner.toString() !== req.user._id.toString() &&
      !project.members.some((m) => m._id.toString() === req.user._id.toString())
    ) {
      return res.status(403).json({ success: false, message: 'Access denied to this project' });
    }

    res.status(200).json({
      success: true,
      data: project,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update project
// @route   PUT /api/projects/:id
// @access  Private/Admin
exports.updateProject = async (req, res, next) => {
  try {
    let project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    project = await Project.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate('owner', 'name email avatarColor')
      .populate('members', 'name email avatarColor');

    // Log Activity
    await ActivityLog.create({
      user: req.user._id,
      action: `updated project "${project.name}" details`,
      project: project._id,
    });

    res.status(200).json({
      success: true,
      data: project,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete project (Cascade delete tasks!)
// @route   DELETE /api/projects/:id
// @access  Private/Admin
exports.deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    const projectName = project.name;

    // Delete all associated tasks
    await Task.deleteMany({ project: req.params.id });

    // Delete project
    await project.deleteOne();

    // Log Activity
    await ActivityLog.create({
      user: req.user._id,
      action: `deleted project "${projectName}"`,
    });

    res.status(200).json({
      success: true,
      message: 'Project and all associated tasks successfully deleted',
    });
  } catch (error) {
    next(error);
  }
};
