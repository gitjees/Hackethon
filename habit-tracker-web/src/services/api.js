import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://localhost:5179/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    console.log(`Making ${config.method?.toUpperCase()} request to: ${config.url}`);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export const habitAPI = {
  // Get all habits
  getHabits: async () => {
    try {
      const response = await api.get('/habits');
      return response.data;
    } catch (error) {
      console.error('Error fetching habits:', error);
      throw error;
    }
  },

  // Get single habit
  getHabit: async (id) => {
    try {
      const response = await api.get(`/habits/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching habit:', error);
      throw error;
    }
  },

  // Create new habit
  createHabit: async (habitData) => {
    try {
      const response = await api.post('/habits', habitData);
      return response.data;
    } catch (error) {
      console.error('Error creating habit:', error);
      throw error;
    }
  },

  // Update habit
  updateHabit: async (id, habitData) => {
    try {
      const response = await api.put(`/habits/${id}`, habitData);
      return response.data;
    } catch (error) {
      console.error('Error updating habit:', error);
      throw error;
    }
  },

  // Delete habit
  deleteHabit: async (id) => {
    try {
      await api.delete(`/habits/${id}`);
      return true;
    } catch (error) {
      console.error('Error deleting habit:', error);
      throw error;
    }
  },

  // Toggle habit completion
  toggleCompletion: async (habitId, date = new Date()) => {
    try {
      const response = await api.post(`/habits/${habitId}/toggle`, {
        date: date.toISOString()
      });
      return response.data;
    } catch (error) {
      console.error('Error toggling completion:', error);
      throw error;
    }
  },

  // Get habit stats
  getHabitStats: async (habitId) => {
    try {
      const response = await api.get(`/habits/${habitId}/stats`);
      return response.data;
    } catch (error) {
      console.error('Error fetching habit stats:', error);
      throw error;
    }
  }
};