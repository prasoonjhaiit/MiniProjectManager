import axios from 'axios';
import type { ScheduleRequest, ScheduleResponse } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5179/api';

export const scheduleProjectTasks = async (
  projectId: number,
  request: ScheduleRequest
): Promise<ScheduleResponse> => {
  const token = localStorage.getItem('token');
  
  console.log('API URL:', `${API_URL}/projects/${projectId}/schedule`); // Debug
  console.log('Request:', request); // Debug
  
  const response = await axios.post<ScheduleResponse>(
    `${API_URL}/projects/${projectId}/schedule`,
    request,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    }
  );
  
  return response.data;
};