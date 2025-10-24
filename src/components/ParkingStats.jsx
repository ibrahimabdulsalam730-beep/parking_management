import React from 'react';
import { Car, MapPin, DollarSign, Clock } from 'lucide-react';

const ParkingStats = ({ stats }) => {
  const occupancyRate = ((stats.occupiedSpots / stats.totalSpots) * 100).toFixed(1);

  const statCards = [
    {
      title: 'Total Spots',
      value: stats.totalSpots,
      icon: MapPin,
      color: 'bg-blue-500',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-600'
    },
    {
      title: 'Occupied',
      value: stats.occupiedSpots,
      icon: Car,
      color: 'bg-red-500',
      bgColor: 'bg-red-50',
      textColor: 'text-red-600'
    },
    {
      title: 'Available',
      value: stats.availableSpots,
      icon: Clock,
      color: 'bg-green-500',
      bgColor: 'bg-green-50',
      textColor: 'text-green-600'
    },
    {
      title: 'Today\'s Revenue',
      value: `$${stats.totalRevenue}`,
      icon: DollarSign,
      color: 'bg-amber-500',
      bgColor: 'bg-amber-50',
      textColor: 'text-amber-600'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {statCards.map((stat, index) => (
        <div key={index} className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">{stat.title}</p>
              <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
              {stat.title === 'Occupied' && (
                <p className="text-xs text-gray-500 mt-1">
                  {occupancyRate}% occupancy
                </p>
              )}
            </div>
            <div className={`p-3 ${stat.bgColor} rounded-lg`}>
              <stat.icon className={`h-6 w-6 ${stat.textColor}`} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ParkingStats;