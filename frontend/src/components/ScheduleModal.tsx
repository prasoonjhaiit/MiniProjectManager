import React, { useState } from 'react';
import { scheduleProjectTasks } from '../services/scheduleService';
import type { ScheduleRequest } from '../types';

interface ScheduleModalProps {
  projectId: number;
  onClose: () => void;
  onScheduled: () => void;
}

const ScheduleModal: React.FC<ScheduleModalProps> = ({ projectId, onClose, onScheduled }) => {
  // Get today's date in YYYY-MM-DD format (this is what date inputs use)
  const today = new Date();
  const todayString = today.toISOString().split('T')[0];
  
  const twoWeeksLater = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
  const twoWeeksString = twoWeeksLater.toISOString().split('T')[0];

  const [startDate, setStartDate] = useState(todayString);
  const [endDate, setEndDate] = useState(twoWeeksString);
  const [dailyWorkHours, setDailyWorkHours] = useState(8);
  const [workingDays, setWorkingDays] = useState<string[]>([
    'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const allDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  const toggleDay = (day: string) => {
    if (workingDays.includes(day)) {
      setWorkingDays(workingDays.filter(d => d !== day));
    } else {
      setWorkingDays([...workingDays, day]);
    }
  };

  const handleSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validation: Check if at least one working day is selected
    if (workingDays.length === 0) {
      setError('Please select at least one working day');
      setLoading(false);
      return;
    }

    // Validation: Check if dates are valid
    if (endDate < startDate) {
      setError('End date must be after start date');
      setLoading(false);
      return;
    }

    try {
      const request: ScheduleRequest = {
        startDate: startDate,
        endDate: endDate,
        dailyWorkHours,
        workingDays,
      };

      console.log('Scheduling request:', request);
      const response = await scheduleProjectTasks(projectId, request);
      console.log('Schedule response:', response);
      
      alert(`✅ ${response.message}\n\nScheduled ${response.scheduledTasks.length} tasks successfully!`);
      onScheduled();
      onClose();
    } catch (err: any) {
      console.error('Schedule error:', err);
      const errorMessage = err.response?.data?.message 
        || err.response?.data 
        || err.message 
        || 'Failed to schedule tasks';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
        <div className="modal-header">
          <h2>📅 Smart Scheduler</h2>
          <button onClick={onClose} className="modal-close">
            ×
          </button>
        </div>

        <p style={{ color: '#666', marginBottom: '20px', fontSize: '14px' }}>
          Automatically schedule all incomplete tasks across your working days
        </p>
        
        {error && (
          <div style={{
            backgroundColor: '#fee2e2',
            border: '1px solid #fca5a5',
            color: '#991b1b',
            padding: '12px',
            borderRadius: '6px',
            marginBottom: '16px',
            fontSize: '14px'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSchedule} className="modal-form">
          <div className="form-group">
            <label htmlFor="startDate">Start Date</label>
            <input
              type="date"
              id="startDate"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              min={todayString}
              className="form-input"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="endDate">End Date</label>
            <input
              type="date"
              id="endDate"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              min={startDate}
              className="form-input"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="dailyHours">
              Daily Work Hours: <strong style={{ color: '#2563eb' }}>{dailyWorkHours}</strong>
            </label>
            <input
              type="range"
              id="dailyHours"
              min="1"
              max="12"
              value={dailyWorkHours}
              onChange={(e) => setDailyWorkHours(Number(e.target.value))}
              style={{ width: '100%' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#888', marginTop: '4px' }}>
              <span>1 hr</span>
              <span>12 hrs</span>
            </div>
          </div>

          <div className="form-group">
            <label>Working Days (Select at least one)</label>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '8px',
              padding: '12px',
              backgroundColor: '#f5f5f5',
              borderRadius: '6px',
              border: '1px solid #ddd'
            }}>
              {allDays.map(day => (
                <label 
                  key={day} 
                  style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    cursor: 'pointer',
                    fontSize: '14px',
                    color: '#333',
                    userSelect: 'none'
                  }}
                >
                  <input
                    type="checkbox"
                    checked={workingDays.includes(day)}
                    onChange={() => toggleDay(day)}
                    style={{ 
                      marginRight: '8px',
                      cursor: 'pointer',
                      width: '16px',
                      height: '16px'
                    }}
                  />
                  <span>{day}</span>
                </label>
              ))}
            </div>
            {workingDays.length > 0 && (
              <p style={{ 
                fontSize: '12px', 
                color: '#059669', 
                marginTop: '8px',
                marginBottom: 0 
              }}>
                ✓ {workingDays.length} day{workingDays.length > 1 ? 's' : ''} selected
              </p>
            )}
          </div>

          <div className="modal-actions">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="btn btn-secondary"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={loading || workingDays.length === 0}
              className="btn btn-primary"
              style={{ 
                backgroundColor: (loading || workingDays.length === 0) ? '#ccc' : undefined,
                cursor: (loading || workingDays.length === 0) ? 'not-allowed' : 'pointer'
              }}
            >
              {loading ? '⏳ Scheduling...' : '✨ Schedule Tasks'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ScheduleModal;