import React, { useState } from 'react';
import { History, Car, Clock, DollarSign, Calendar, Search } from 'lucide-react';
import { VehicleStatus } from '../types/parking';

const ParkingHistory = ({ vehicles }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const departedVehicles = vehicles.filter(v => v.status === VehicleStatus.DEPARTED);
  const filteredHistory = departedVehicles.filter(vehicle =>
    vehicle.licensePlate.toLowerCase().includes(searchTerm.toLowerCase()) ||
    vehicle.ownerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    vehicle.parkingSpot.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const calculateDuration = (arrivalTime, departureTime) => {
    const arrival = new Date(arrivalTime);
    const departure = new Date(departureTime);
    const diffMs = departure.getTime() - arrival.getTime();
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  const calculateFee = (arrivalTime, departureTime) => {
    const arrival = new Date(arrivalTime);
    const departure = new Date(departureTime);
    const diffMs = departure.getTime() - arrival.getTime();
    const hours = Math.ceil(diffMs / (1000 * 60 * 60));
    return hours * 5; // $5 per hour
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
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-amber-100 rounded-lg">
          <History className="h-6 w-6 text-amber-600" />
        </div>
        <h2 className="text-xl font-semibold text-gray-800">
          Parking History ({departedVehicles.length})
        </h2>
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search parking history..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all duration-200"
        />
      </div>

      <div className="space-y-3 max-h-96 overflow-y-auto">
        {filteredHistory.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <History className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>{searchTerm ? 'No history found matching your search' : 'No parking history yet'}</p>
          </div>
        ) : (
          filteredHistory
            .sort((a, b) => new Date(b.departureTime).getTime() - new Date(a.departureTime).getTime())
            .map((vehicle) => (
              <div
                key={vehicle.id}
                className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all duration-200"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="p-1.5 bg-gray-100 rounded">
                        <Car className="h-5 w-5" />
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

                    <div className="text-sm text-gray-600 space-y-1">
                      <p><strong>Owner:</strong> {vehicle.ownerName}</p>
                      <p><strong>Spot:</strong> {vehicle.parkingSpot}</p>
                    </div>

                    <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                      <div className="p-2 bg-green-50 rounded">
                        <div className="flex items-center gap-2 text-green-700">
                          <Calendar className="h-4 w-4" />
                          <span className="font-medium">Arrived</span>
                        </div>
                        <p className="text-green-600 mt-1">{new Date(vehicle.arrivalTime).toLocaleString()}</p>
                      </div>
                      <div className="p-2 bg-red-50 rounded">
                        <div className="flex items-center gap-2 text-red-700">
                          <Calendar className="h-4 w-4" />
                          <span className="font-medium">Departed</span>
                        </div>
                        <p className="text-red-600 mt-1">{new Date(vehicle.departureTime).toLocaleString()}</p>
                      </div>
                    </div>
                  </div>

                  <div className="ml-4 text-right">
                    <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                      <Clock className="h-4 w-4" />
                      <span>{calculateDuration(vehicle.arrivalTime, vehicle.departureTime)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-lg font-bold text-green-600">
                      <DollarSign className="h-5 w-5" />
                      <span>${calculateFee(vehicle.arrivalTime, vehicle.departureTime)}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))
        )}
      </div>
    </div>
  );
};

export default ParkingHistory;