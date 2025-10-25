import { useState } from 'react';
import type { Task } from '../types';

interface TaskItemProps {
  task: Task;
  onToggle: (id: number) => void;
  onUpdate: (id: number, title: string, dueDate?: string) => void;
  onDelete: (id: number) => void;
}

const TaskItem = ({ task, onToggle, onUpdate, onDelete }: TaskItemProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editDueDate, setEditDueDate] = useState(
    task.dueDate ? task.dueDate.split('T')[0] : ''
  );

  const handleSave = () => {
    if (editTitle.trim()) {
      onUpdate(task.id, editTitle, editDueDate || undefined);
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setEditTitle(task.title);
    setEditDueDate(task.dueDate ? task.dueDate.split('T')[0] : '');
    setIsEditing(false);
  };

  const isOverdue = task.dueDate && !task.isCompleted && new Date(task.dueDate) < new Date();

  return (
    <div className={`task-item ${task.isCompleted ? 'completed' : ''} ${isOverdue ? 'overdue' : ''}`}>
      <div className="task-content">
        {/* Toggle Switch */}
        <div
          className={`toggle-switch ${task.isCompleted ? 'active' : ''}`}
          onClick={() => onToggle(task.id)}
          title={task.isCompleted ? 'Mark as incomplete' : 'Mark as complete'}
        >
          <div className="toggle-slider"></div>
        </div>

        {isEditing ? (
          <div className="task-edit-form">
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="edit-input"
              placeholder="Task title"
              autoFocus
            />
            <input
              type="date"
              value={editDueDate}
              onChange={(e) => setEditDueDate(e.target.value)}
              className="edit-input date-input"
            />
          </div>
        ) : (
          <div className="task-info">
            <span className={`task-title ${task.isCompleted ? 'completed' : ''}`}>
              {task.title}
            </span>
            {task.dueDate && (
              <span className={`task-due-date ${isOverdue ? 'overdue' : ''}`}>
                📅 {new Date(task.dueDate).toLocaleDateString()}
              </span>
            )}
          </div>
        )}
      </div>

      <div className="task-actions">
        {isEditing ? (
          <>
            <button onClick={handleSave} className="btn-icon btn-save" title="Save">
              ✓
            </button>
            <button onClick={handleCancel} className="btn-icon btn-cancel" title="Cancel">
              ✕
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => setIsEditing(true)}
              className="btn-icon btn-edit"
              title="Edit"
            >
              ✏️
            </button>
            <button
              onClick={() => {
                if (window.confirm('Delete this task?')) {
                  onDelete(task.id);
                }
              }}
              className="btn-icon btn-delete"
              title="Delete"
            >
              🗑️
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default TaskItem;