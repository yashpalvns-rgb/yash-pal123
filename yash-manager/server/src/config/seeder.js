const User = require('../models/User');
const Project = require('../models/Project');
const Task = require('../models/Task');
const ActivityLog = require('../models/ActivityLog');

const seedData = async () => {
  try {
    // Check if database is already populated
    const userCount = await User.countDocuments();
    if (userCount > 0) {
      console.log('🌱 Database already populated. Skipping seeder...');
      return;
    }

    console.log('🌱 Database is empty. Seeding initial dummy data...');

    // 1. Create Users
    const admin = await User.create({
      name: 'Alex Rivera',
      email: 'admin@team.com',
      password: 'password123',
      role: 'admin',
      avatarColor: '#8b5cf6', // Violet
    });

    const member1 = await User.create({
      name: 'Sarah Connor',
      email: 'sarah@team.com',
      password: 'password123',
      role: 'member',
      avatarColor: '#ec4899', // Pink
    });

    const member2 = await User.create({
      name: 'James Chen',
      email: 'james@team.com',
      password: 'password123',
      role: 'member',
      avatarColor: '#3b82f6', // Blue
    });

    const member3 = await User.create({
      name: 'Emily Watson',
      email: 'emily@team.com',
      password: 'password123',
      role: 'member',
      avatarColor: '#10b981', // Emerald
    });

    console.log('✅ Created 4 Seed Users (1 Admin, 3 Members)');

    // 2. Create Projects
    const deadline1 = new Date();
    deadline1.setDate(deadline1.getDate() + 14); // 2 weeks from now

    const project1 = await Project.create({
      name: 'Linear Brand Identity Redesign',
      description: 'Revamping the core brand identity including modern SVG icons, brand style guidelines, and high-fidelity typography selections.',
      deadline: deadline1,
      owner: admin._id,
      members: [member1._id, member2._id],
    });

    const deadline2 = new Date();
    deadline2.setDate(deadline2.getDate() + 30); // 1 month from now

    const project2 = await Project.create({
      name: 'SaaS Analytics Dashboard Integration',
      description: 'Integrating analytical Recharts streams on the frontend and aggregating Mongo performance pipelines on the backend.',
      deadline: deadline2,
      owner: admin._id,
      members: [member2._id, member3._id],
    });

    console.log('✅ Created 2 Seed Projects');

    // 3. Create Tasks
    const date1 = new Date();
    date1.setDate(date1.getDate() + 5);
    const date2 = new Date();
    date2.setDate(date2.getDate() + 9);
    const date3 = new Date();
    date3.setDate(date3.getDate() + 12);
    const date4 = new Date();
    date4.setDate(date4.getDate() - 1); // Overdue task!

    // Project 1 Tasks
    const task1 = await Task.create({
      title: 'Create Visual Moodboard & Brand Archetypes',
      description: 'Research styling alignments and compile dark-theme palettes, geometric structures, and clean neon outlines.',
      priority: 'high',
      status: 'completed',
      dueDate: date1,
      project: project1._id,
      assignedTo: member1._id,
      createdBy: admin._id,
    });

    const task2 = await Task.create({
      title: 'Draft Component Typography Guidelines',
      description: 'Define type styles, line heights, and component-level grids using Tailwind configurations.',
      priority: 'medium',
      status: 'in-progress',
      dueDate: date2,
      project: project1._id,
      assignedTo: member1._id,
      createdBy: admin._id,
    });

    const task3 = await Task.create({
      title: 'Assemble Figma High Fidelity Grid Mockups',
      description: 'Design key interface panels, landing structures, side navigation panels, and interactive popup layouts.',
      priority: 'high',
      status: 'todo',
      dueDate: date3,
      project: project1._id,
      assignedTo: member2._id,
      createdBy: admin._id,
    });

    const task4 = await Task.create({
      title: 'Gather Client Feedback on Moodboard',
      description: 'Conduct interview sessions to align on typography weights and dark backdrop shades.',
      priority: 'low',
      status: 'todo',
      dueDate: date4, // Overdue!
      project: project1._id,
      assignedTo: member1._id,
      createdBy: admin._id,
    });

    // Project 2 Tasks
    const task5 = await Task.create({
      title: 'Define Backend API Schema Aggregations',
      description: 'Construct mongoose database relationship models and pipeline filters mapping totals, progress rates, and priorities.',
      priority: 'high',
      status: 'completed',
      dueDate: date1,
      project: project2._id,
      assignedTo: member2._id,
      createdBy: admin._id,
    });

    const task6 = await Task.create({
      title: 'Integrate Recharts Core Area Curves & Donut Graphs',
      description: 'Bind React charts to API analytical scopes, showing interactive tooltips and custom gradient fills.',
      priority: 'medium',
      status: 'in-progress',
      dueDate: date2,
      project: project2._id,
      assignedTo: member3._id,
      createdBy: admin._id,
    });

    const task7 = await Task.create({
      title: 'Implement JWT Role Authorization Guards',
      description: 'Secure server-side routes and structure protected route wrapper panels for React authentication checks.',
      priority: 'high',
      status: 'todo',
      dueDate: date3,
      project: project2._id,
      assignedTo: member2._id,
      createdBy: admin._id,
    });

    const task8 = await Task.create({
      title: 'Create Automated Endpoint & E2E Validation Suites',
      description: 'Write unit tests validating login requests, restricted projects access scopes, and cascade task deletes.',
      priority: 'low',
      status: 'todo',
      dueDate: date4, // Overdue!
      project: project2._id,
      assignedTo: member3._id,
      createdBy: admin._id,
    });

    console.log('✅ Created 8 Seed Tasks');

    // 4. Create Activity Logs
    await ActivityLog.create([
      {
        user: admin._id,
        action: `created project "${project1.name}"`,
        project: project1._id,
        timestamp: new Date(Date.now() - 4 * 3600000), // 4 hours ago
      },
      {
        user: admin._id,
        action: `created project "${project2.name}"`,
        project: project2._id,
        timestamp: new Date(Date.now() - 3.5 * 3600000), // 3.5 hours ago
      },
      {
        user: admin._id,
        action: `created task "${task1.title}" and assigned it to ${member1.name}`,
        project: project1._id,
        task: task1._id,
        timestamp: new Date(Date.now() - 3 * 3600000),
      },
      {
        user: member1._id,
        action: `moved task "${task1.title}" from "todo" to "in-progress"`,
        project: project1._id,
        task: task1._id,
        timestamp: new Date(Date.now() - 2.5 * 3600000),
      },
      {
        user: admin._id,
        action: `created task "${task5.title}" and assigned it to ${member2.name}`,
        project: project2._id,
        task: task5._id,
        timestamp: new Date(Date.now() - 2 * 3600000),
      },
      {
        user: member1._id,
        action: `moved task "${task1.title}" from "in-progress" to "completed"`,
        project: project1._id,
        task: task1._id,
        timestamp: new Date(Date.now() - 1 * 3600000), // 1 hour ago
      },
      {
        user: member2._id,
        action: `moved task "${task5.title}" from "in-progress" to "completed"`,
        project: project2._id,
        task: task5._id,
        timestamp: new Date(Date.now() - 0.5 * 3600000), // 30 mins ago
      },
    ]);

    console.log('✅ Created 7 Seed Activity Logs');
    console.log('🌱 Seeding process complete!');
  } catch (error) {
    console.error('❌ Seeder Failed:', error.message);
  }
};

module.exports = seedData;
