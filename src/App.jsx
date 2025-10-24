import React, { useState, useEffect } from 'react';
import { Car, MapPin } from 'lucide-react';
import VehicleEntryForm from './components/VehicleEntryForm';
import ActiveParkingList from './components/ActiveParkingList';
import ParkingStats from './components/ParkingStats';
import ParkingHistory from './components/ParkingHistory';
import { useParkingData } from './Hooks/useParkingData';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState({
    totalSpots: 50,
    occupiedSpots: 0,
    availableSpots: 50,
    totalRevenue: 0
  });
  const [occupiedSpots, setOccupiedSpots] = useState([]);
  
  const { 
    vehicles, 
    loading, 
    error, 
    addVehicle, 
    exitVehicle, 
    getStats, 
    getOccupiedSpots,
    refreshData 
  } = useParkingData();

  // Load stats and occupied spots
  useEffect(() => {
    const loadData = async () => {
      try {
        const [statsData, spotsData] = await Promise.all([
          getStats(),
          getOccupiedSpots()
        ]);
        setStats(statsData);
        setOccupiedSpots(spotsData);
      } catch (err) {
        console.error('Error loading data:', err);
        // Set default values on error
        setStats({
          totalSpots: 50,
          occupiedSpots: 0,
          availableSpots: 50,
          totalRevenue: 0
        });
        setOccupiedSpots([]);
      }
    };

    loadData();
    // Refresh data every 30 seconds
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, [getStats, getOccupiedSpots]);

  const handleAddVehicle = async (vehicleData) => {
    try {
      await addVehicle(vehicleData);
      // Refresh stats and occupied spots after adding vehicle
      try {
        const [statsData, spotsData] = await Promise.all([
          getStats(),
          getOccupiedSpots()
        ]);
        setStats(statsData);
        setOccupiedSpots(spotsData);
      } catch (refreshErr) {
        console.error('Error refreshing data after add:', refreshErr);
      }
    } catch (err) {
      throw err;
    }
  };

  const handleVehicleExit = async (vehicleId) => {
    try {
      await exitVehicle(vehicleId);
      // Refresh stats and occupied spots after vehicle exit
      try {
        const [statsData, spotsData] = await Promise.all([
          getStats(),
          getOccupiedSpots()
        ]);
        setStats(statsData);
        setOccupiedSpots(spotsData);
      } catch (refreshErr) {
        console.error('Error refreshing data after exit:', refreshErr);
      }
    } catch (err) {
      throw err;
    }
  };

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: Car },
    { id: 'history', label: 'History', icon: MapPin }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading parking data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="p-4 bg-red-100 rounded-lg mb-4">
            <p className="text-red-600">{error}</p>
          </div>
          <button 
            onClick={refreshData}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-600 rounded-lg">
                <Car className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-800">ParkSmart</h1>
                <p className="text-sm text-gray-600">Parking Management System</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <div className="text-right">
                <div className="text-sm text-gray-600">Current Time</div>
                <div className="font-medium text-gray-800">
                  {new Date().toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="flex space-x-1 bg-white rounded-lg p-1 shadow-sm border border-gray-200 w-fit">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'dashboard' ? (
          <>
            <ParkingStats stats={stats} />
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-1">
                <VehicleEntryForm 
                  onAddVehicle={handleAddVehicle}
                  occupiedSpots={occupiedSpots}
                />
              </div>
              
              <div className="lg:col-span-2">
                <ActiveParkingList 
                  vehicles={vehicles}
                  onVehicleExit={handleVehicleExit}
                />
              </div>
            </div>
          </>
        ) : (
          <ParkingHistory vehicles={vehicles} />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="text-center text-sm text-gray-600">
            <p>&copy; 2025 ParkSmart. Built with React and Flask.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;