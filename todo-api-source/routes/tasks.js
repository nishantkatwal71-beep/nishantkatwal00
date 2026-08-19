const express = require('express');
const { Op } = require('sequelize');
const Task = require('../models/Task');
const ApiError = require('../utils/ApiError');

const router = express.Router();

// Small async wrapper so route handlers can `await` without needing
// try/catch in every single function — errors fall through to the
// global error-handling middleware in server.js.
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// Helper: fetch a task by id or throw a 404 ApiError.
async function findTaskOrFail(id) {
  const task = await Task.findByPk(id);
  if (!task) {
    throw new ApiError(404, `Task with id '${id}' was not found`);
  }
  return task;
}

// CREATE — POST /api/tasks
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { title, description, isCompleted, dueDate } = req.body;

    if (!title || typeof title !== 'string' || !title.trim()) {
      throw new ApiError(400, 'title is required and must be a non-empty string');
    }

    const task = await Task.create({ title, description, isCompleted, dueDate });
    res.status(201).json(task);
  })
);

// READ ALL — GET /api/tasks?completed=true
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const where = {};
    if (typeof req.query.completed !== 'undefined') {
      if (!['true', 'false'].includes(req.query.completed)) {
        throw new ApiError(400, "completed query parameter must be 'true' or 'false'");
      }
      where.isCompleted = req.query.completed === 'true';
    }

    const tasks = await Task.findAll({ where, order: [['createdAt', 'DESC']] });
    res.status(200).json(tasks);
  })
);

// READ ONE — GET /api/tasks/:id
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const task = await findTaskOrFail(req.params.id);
    res.status(200).json(task);
  })
);

// UPDATE — PUT/PATCH /api/tasks/:id
router.put('/:id', asyncHandler(updateTask));
router.patch('/:id', asyncHandler(updateTask));

async function updateTask(req, res) {
  const task = await findTaskOrFail(req.params.id);

  const { title, description, isCompleted, dueDate } = req.body;

  if (typeof title !== 'undefined' && (!title || !String(title).trim())) {
    throw new ApiError(400, 'title cannot be empty');
  }
  if (typeof title !== 'undefined' && String(title).length > 100) {
    throw new ApiError(400, 'title must be 100 characters or fewer');
  }
  if (typeof isCompleted !== 'undefined' && typeof isCompleted !== 'boolean') {
    throw new ApiError(400, 'isCompleted must be a boolean');
  }

  if (typeof title !== 'undefined') task.title = title;
  if (typeof description !== 'undefined') task.description = description;
  if (typeof isCompleted !== 'undefined') task.isCompleted = isCompleted;
  if (typeof dueDate !== 'undefined') task.dueDate = dueDate;

  await task.save();
  res.status(200).json(task);
}

// DELETE — DELETE /api/tasks/:id
router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const task = await findTaskOrFail(req.params.id);
    await task.destroy();
    res.status(200).json({ message: `Task with id '${req.params.id}' was deleted successfully` });
  })
);

module.exports = router;
