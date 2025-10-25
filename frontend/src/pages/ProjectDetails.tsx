import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { projectsApi, tasksApi } from '../services/api';
import type { Project, Task } from '../types';
import TaskItem from '../components/TaskItem';
import ScheduleModal from '../components/ScheduleModal';

const ProjectDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const projectId = parseInt(id || '0');

  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false); // NEW
  const [newTask, setNewTask] = useState({ title: '', dueDate: '' });

  useEffect(() => {
    if (projectId) {
      loadProjectAndTasks();
    }
  }, [projectId]);

  const loadProjectAndTasks = async () => {
    try {
      setLoading(true);
      setError('');
      const [projectData, tasksData] = await Promise.all([
        projectsApi.getById(projectId),
        tasksApi.getAll(projectId),
      ]);
      setProject(projectData);
      setTasks(tasksData);
    } catch (err: any) {
      setError('Failed to load project details');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newTask.title.trim()) {
      alert('Please enter a task title');
      return;
    }

    try {
      const created = await tasksApi.create(projectId, {
        title: newTask.title,
        dueDate: newTask.dueDate || undefined,
      });
      setTasks([...tasks, created]);
      setNewTask({ title: '', dueDate: '' });
      setShowModal(false);
    } catch (err: any) {
      alert('Failed to create task');
    }
  };

  const handleToggleTask = async (taskId: number) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    try {
      const updated = await tasksApi.update(taskId, {
        isCompleted: !task.isCompleted,
      });
      setTasks(tasks.map((t) => (t.id === taskId ? updated : t)));
    } catch (err: any) {
      alert('Failed to update task');
    }
  };

  const handleUpdateTask = async (taskId: number, title: string, dueDate?: string) => {
    try {
      const updated = await tasksApi.update(taskId, {
        title,
        dueDate: dueDate || undefined,
      });
      setTasks(tasks.map((t) => (t.id === taskId ? updated : t)));
    } catch (err: any) {
      alert('Failed to update task');
    }
  };

  const handleDeleteTask = async (taskId: number) => {
    try {
      await tasksApi.delete(taskId);
      setTasks(tasks.filter((t) => t.id !== taskId));
    } catch (err: any) {
      alert('Failed to delete task');
    }
  };

  const activeTasks = tasks.filter((t) => !t.isCompleted);
  const completedTasks = tasks.filter((t) => t.isCompleted);

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading project...</p>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="error-page">
        <h2>Error</h2>
        <p>{error || 'Project not found'}</p>
        <button onClick={() => navigate('/dashboard')} className="btn btn-primary">
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="project-details">
      <div className="project-header">
        <button onClick={() => navigate('/dashboard')} className="btn-back">
          ← Back to Dashboard
        </button>

        <div className="project-info">
          <h1>{project.title}</h1>
          {project.description && <p className="project-description">{project.description}</p>}
          <div className="project-meta">
            <span>📅 Created: {new Date(project.createdAt).toLocaleDateString()}</span>
            <span>📊 {tasks.length} tasks total</span>
            <span>✓ {completedTasks.length} completed</span>
          </div>
        </div>

        {/* NEW: Action buttons container */}
        <div className="action-buttons">
          <button 
            onClick={() => setShowScheduleModal(true)} 
            className="btn btn-success"
            disabled={activeTasks.length === 0}
            title={activeTasks.length === 0 ? 'No active tasks to schedule' : 'Auto-schedule tasks'}
          >
            📅 Smart Schedule
          </button>
          <button onClick={() => setShowModal(true)} className="btn btn-primary">
            ➕ Add Task
          </button>
        </div>
      </div>

      <div className="tasks-section">
        {/* Active Tasks */}
        <div className="task-group">
          <h3>Active Tasks ({activeTasks.length})</h3>
          {activeTasks.length === 0 ? (
            <div className="empty-state-small">No active tasks</div>
          ) : (
            <div className="tasks-list">
              {activeTasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onToggle={handleToggleTask}
                  onUpdate={handleUpdateTask}
                  onDelete={handleDeleteTask}
                />
              ))}
            </div>
          )}
        </div>

        {/* Completed Tasks */}
        <div className="task-group">
          <h3>Completed Tasks ({completedTasks.length})</h3>
          {completedTasks.length === 0 ? (
            <div className="empty-state-small">No completed tasks yet</div>
          ) : (
            <div className="tasks-list">
              {completedTasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onToggle={handleToggleTask}
                  onUpdate={handleUpdateTask}
                  onDelete={handleDeleteTask}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Create Task Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add New Task</h2>
              <button onClick={() => setShowModal(false)} className="modal-close">
                ×
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="modal-form">
              <div className="form-group">
                <label htmlFor="taskTitle">Task Title *</label>
                <input
                  type="text"
                  id="taskTitle"
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  placeholder="Enter task title"
                  className="form-input"
                  maxLength={200}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="dueDate">Due Date (Optional)</label>
                <input
                  type="date"
                  id="dueDate"
                  value={newTask.dueDate}
                  onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Add Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* NEW: Schedule Modal */}
      {showScheduleModal && (
        <ScheduleModal
          projectId={projectId}
          onClose={() => setShowScheduleModal(false)}
          onScheduled={() => {
            loadProjectAndTasks(); // Reload to show updated due dates
          }}
        />
      )}
    </div>
  );
};

export default ProjectDetails;