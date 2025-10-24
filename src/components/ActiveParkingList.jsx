import React, { useState } from 'react';
import { Car, Clock, User, Phone, MapPin, LogOut, Search } from 'lucide-react';
import { VehicleStatus } from '../types/parking';

const ActiveParkingList = ({ vehicles, onVehicleExit }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [exitingVehicles, setExitingVehicles] = useState(new Set());

  const activeVehicles = vehicles.filter(v => v.status === VehicleStatus.PARKED);
  const filteredVehicles = activeVehicles.filter(vehicle =>
    vehicle.licensePlate.toLowerCase().includes(searchTerm.toLowerCase()) ||
    vehicle.ownerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    vehicle.parkingSpot.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleExit = async (vehicleId) => {
    setExitingVehicles(prev => new Set(prev).add(vehicleId));
    try {
      await onVehicleExit(vehicleId);
    } catch (error) {
      console.error('Error exiting vehicle:', error);
    } finally {
      setExitingVehicles(prev => {
        const newSet = new Set(prev);
        newSet.delete(vehicleId);
        return newSet;
      });
    }
  };

  const calculateDuration = (arrivalTime) => {
    const now = new Date();
    const arrival = new Date(arrivalTime);
    const diffMs = now.getTime() - arrival.getTime();
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  const calculateFee = (arrivalTime) => {
    const now = new Date();
    const arrival = new Date(arrivalTime);
    const diffMs = now.getTime() - arrival.getTime();
    const hours = Math.ceil(diffMs / (1000 * 60 * 60));
    return hours * 5; // $5 per hour
  };

  const getVehicleIcon = () => {
    return <Car className="h-5 w-5" />;
  };

  const getVehicleTypeColor = (type) => {
    const colors = {
      car: 'bg-blue-100 text-blue-800',
      motorcycle: 'bg-green-100 text-green-800',
      truck: 'bg-orange-100 text-orange-800',
      van: 'bg-purple-100 text-purple-800'
    };
    return colors[type] || colors.car;
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-green-100 rounded-lg">
            <Car className="h-6 w-6 text-green-600" />
          </div>
          <h2 className="text-xl font-semibold text-gray-800">
            Active Parking ({activeVehicles.length})
          </h2>
        </div>
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search by license plate, owner name, or spot..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
        />
      </div>

      <div className="space-y-3 max-h-96 overflow-y-auto">
        {filteredVehicles.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Car className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>{searchTerm ? 'No vehicles found matching your search' : 'No vehicles currently parked'}</p>
          </div>
        ) : (
          filteredVehicles.map((vehicle) => (
            <div
              key={vehicle.id}
              className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all duration-200"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-1.5 bg-gray-100 rounded">
                      {getVehicleIcon()}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-800 text-lg">
                        {vehicle.licensePlate}
                      </h3>
                      <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getVehicleTypeColor(vehicle.vehicleType)}`}>
                        {vehicle.vehicleType.charAt(0).toUpperCase() + vehicle.vehicleType.slice(1)}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4" />
                      <span>{vehicle.ownerName}</span>
                    </div>
                    {vehicle.phoneNumber && (
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4" />
                        <span>{vehicle.phoneNumber}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      <span>Spot {vehicle.parkingSpot}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      <span>{calculateDuration(vehicle.arrivalTime)}</span>
                    </div>
                  </div>

                  <div className="mt-2 p-2 bg-gray-50 rounded text-xs">
                    <div className="flex justify-between">
                      <span>Arrived: {new Date(vehicle.arrivalTime).toLocaleString()}</span>
                      <span className="font-semibold">Fee: ${calculateFee(vehicle.arrivalTime)}</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleExit(vehicle.id)}
                  disabled={exitingVehicles.has(vehicle.id)}
                  className="ml-4 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 transform hover:scale-105 disabled:transform-none flex items-center gap-2"
                >
                  {exitingVehicles.has(vehicle.id) ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Exiting...
                    </>
                  ) : (
                    <>
                      <LogOut className="h-4 w-4" />
                      Exit
                    </>
                  )}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ActiveParkingList;