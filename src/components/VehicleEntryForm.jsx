import React, { useState } from 'react';
import { Car, Calendar, Clock, User, Phone, MapPin } from 'lucide-react';
import { VehicleTypes } from '../types/parking';

const VehicleEntryForm = ({ onAddVehicle, occupiedSpots }) => {
  const [formData, setFormData] = useState({
    licensePlate: '',
    vehicleType: VehicleTypes.CAR,
    ownerName: '',
    phoneNumber: '',
    parkingSpot: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.licensePlate || !formData.ownerName || !formData.parkingSpot) return;

    setIsSubmitting(true);
    try {
      await onAddVehicle(formData);
      setFormData({
        licensePlate: '',
        vehicleType: VehicleTypes.CAR,
        ownerName: '',
        phoneNumber: '',
        parkingSpot: ''
      });
    } catch (error) {
      console.error('Error adding vehicle:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const generateSpotOptions = () => {
    const spots = [];
    for (let i = 1; i <= 50; i++) {
      const spotNumber = `A${i.toString().padStart(2, '0')}`;
      spots.push(spotNumber);
    }
    return spots;
  };

  const availableSpots = generateSpotOptions().filter(spot => !occupiedSpots.includes(spot));

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-blue-100 rounded-lg">
          <Car className="h-6 w-6 text-blue-600" />
        </div>
        <h2 className="text-xl font-semibold text-gray-800">Vehicle Entry</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              License Plate *
            </label>
            <input
              type="text"
              required
              value={formData.licensePlate}
              onChange={(e) => setFormData({ ...formData, licensePlate: e.target.value.toUpperCase() })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              placeholder="ABC-1234"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Vehicle Type
            </label>
            <select
              value={formData.vehicleType}
              onChange={(e) => setFormData({ ...formData, vehicleType: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            >
              <option value={VehicleTypes.CAR}>Car</option>
              <option value={VehicleTypes.MOTORCYCLE}>Motorcycle</option>
              <option value={VehicleTypes.TRUCK}>Truck</option>
              <option value={VehicleTypes.VAN}>Van</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Owner Name *
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                required
                value={formData.ownerName}
                onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                placeholder="John Doe"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Phone Number
            </label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="tel"
                value={formData.phoneNumber}
                onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                placeholder="(555) 123-4567"
              />
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Parking Spot *
            </label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <select
                required
                value={formData.parkingSpot}
                onChange={(e) => setFormData({ ...formData, parkingSpot: e.target.value })}
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              >
                <option value="">Select a parking spot</option>
                {availableSpots.map(spot => (
                  <option key={spot} value={spot}>{spot}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
          <Calendar className="h-4 w-4 text-gray-500" />
          <span className="text-sm text-gray-600">Entry Time:</span>
          <span className="text-sm font-medium text-gray-800">
            {new Date().toLocaleString()}
          </span>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white py-2 px-4 rounded-lg font-medium transition-all duration-200 transform hover:scale-105 disabled:transform-none"
        >
          {isSubmitting ? (
            <div className="flex items-center justify-center gap-2">
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Processing...
            </div>
          ) : (
            'Register Vehicle Entry'
          )}
        </button>
      </form>
    </div>
  );
};

export default VehicleEntryForm;