const { DataTypes } = require('sequelize');
const { v4: uuidv4 } = require('uuid');
const sequelize = require('../config/database');

const Task = sequelize.define(
  'Task',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: () => uuidv4(),
      primaryKey: true,
    },
    title: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        notEmpty: { msg: 'title is required' },
        len: { args: [1, 100], msg: 'title must be 100 characters or fewer' },
      },
      set(value) {
        if (typeof value === 'string') {
          this.setDataValue('title', value.trim());
        } else {
          this.setDataValue('title', value);
        }
      },
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    isCompleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    dueDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    tableName: 'tasks',
    timestamps: true, // adds createdAt / updatedAt automatically
  }
);

module.exports = Task;
