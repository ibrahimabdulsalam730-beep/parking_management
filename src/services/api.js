import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Vehicle API endpoints
export const vehicleAPI = {
  // Get all vehicles
  getAll: () => api.get('/vehicles'),
  
  // Get active vehicles only
  getActive: () => api.get('/vehicles/active'),
  
  // Get parking history
  getHistory: () => api.get('/vehicles/history'),
  
  // Add new vehicle
  add: (vehicleData) => api.post('/vehicles', vehicleData),
  
  // Exit vehicle
  exit: (vehicleId) => api.put(`/vehicles/${vehicleId}/exit`),
  
  // Get parking statistics
  getStats: () => api.get('/vehicles/stats'),
  
  // Get occupied spots
  getOccupiedSpots: () => api.get('/vehicles/occupied-spots'),
};

export default api;