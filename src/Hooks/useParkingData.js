import { useState, useEffect, useCallback } from 'react';
import { vehicleAPI } from '../services/api';

export const useParkingData = () => {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load vehicles from backend
  const loadVehicles = useCallback(async () => {
    try {
      setLoading(true);
      const response = await vehicleAPI.getAll();
      setVehicles(response.data);
      setError(null);
    } catch (err) {
      console.error('Error loading vehicles:', err);
      setError('Failed to load vehicles');
    } finally {
      setLoading(false);
    }
  }, []);

  // Load data on mount
  useEffect(() => {
    loadVehicles();
  }, [loadVehicles]);

  const addVehicle = useCallback(async (vehicleData) => {
    try {
      const response = await vehicleAPI.add(vehicleData);
      setVehicles(prev => [...prev, response.data]);
      return response.data;
    } catch (err) {
      console.error('Error adding vehicle:', err);
      throw new Error('Failed to add vehicle');
    }
  }, []);

  const exitVehicle = useCallback(async (vehicleId) => {
    try {
      const response = await vehicleAPI.exit(vehicleId);
      setVehicles(prev => prev.map(vehicle => 
        vehicle.id === vehicleId ? response.data : vehicle
      ));
      return response.data;
    } catch (err) {
      console.error('Error exiting vehicle:', err);
      throw new Error('Failed to exit vehicle');
    }
  }, []);

  const getStats = useCallback(async () => {
    try {
      const response = await vehicleAPI.getStats();
      return response.data;
    } catch (err) {
      console.error('Error getting stats:', err);
      // Return default stats if API fails
      return {
        totalSpots: 50,
        occupiedSpots: 0,
        availableSpots: 50,
        totalRevenue: 0
      };
    }
  }, []);

  const getOccupiedSpots = useCallback(async () => {
    try {
      const response = await vehicleAPI.getOccupiedSpots();
      return response.data;
    } catch (err) {
      console.error('Error getting occupied spots:', err);
      return [];
    }
  }, []);

  return {
    vehicles,
    loading,
    error,
    addVehicle,
    exitVehicle,
    getStats,
    getOccupiedSpots,
    refreshData: loadVehicles
  };
};