import React, { useState, useEffect } from 'react';
import { bedsAPI } from '../services/api';

const BedManagement = () => {
  const [beds, setBeds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ ward: 'ICU', bedNumber: '' });
  
  // Group beds by ward
  const [groupedBeds, setGroupedBeds] = useState({});

  useEffect(() => {
    fetchBeds();
  }, []);

  const fetchBeds = async () => {
    try {
      const res = await bedsAPI.getBeds();
      const fetchedBeds = res.data;
      setBeds(fetchedBeds);
      
      const grouped = fetchedBeds.reduce((acc, bed) => {
        if (!acc[bed.ward]) acc[bed.ward] = [];
        acc[bed.ward].push(bed);
        return acc;
      }, {});
      setGroupedBeds(grouped);
      
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddBed = async (e) => {
    e.preventDefault();
    try {
      await bedsAPI.addBed(formData);
      setShowForm(false);
      setFormData({ ward: 'ICU', bedNumber: '' });
      fetchBeds();
    } catch (err) {
      console.error(err);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await bedsAPI.updateBedStatus(id, { status: newStatus });
      fetchBeds();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div>Loading Bed Management...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Bed & Ward Management</h1>
          <p className="text-gray-600 mt-1">Live overview of hospital capacity</p>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="bg-indigo-600 text-white px-4 py-2 rounded shadow hover:bg-indigo-700"
        >
          {showForm ? 'Cancel' : '+ Add New Bed'}
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow border border-gray-200 mb-8">
          <form onSubmit={handleAddBed} className="flex gap-4 items-end">
            <div>
              <label className="block text-sm font-medium text-gray-700">Ward Type</label>
              <select 
                value={formData.ward} 
                onChange={(e) => setFormData({...formData, ward: e.target.value})}
                className="mt-1 block w-full border border-gray-300 rounded p-2"
              >
                <option value="ICU">ICU</option>
                <option value="General">General</option>
                <option value="Maternity">Maternity</option>
                <option value="Pediatrics">Pediatrics</option>
                <option value="Emergency">Emergency</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Bed Number Identifer</label>
              <input 
                type="text" 
                value={formData.bedNumber} 
                onChange={(e) => setFormData({...formData, bedNumber: e.target.value})}
                placeholder="e.g. ICU-01" 
                className="mt-1 block w-full border border-gray-300 rounded p-2"
                required
              />
            </div>
            <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 h-10">Add Bed</button>
          </form>
        </div>
      )}

      <div className="space-y-10">
        {Object.keys(groupedBeds).map(ward => (
          <div key={ward} className="bg-white rounded-lg shadow overflow-hidden">
            <div className="bg-gray-800 text-white px-6 py-3 border-b flex justify-between items-center">
              <h3 className="text-lg font-bold uppercase tracking-wider">{ward} WARD</h3>
              <div className="text-sm font-medium">
                Capacity: {groupedBeds[ward].filter(b => b.status === 'occupied').length} / {groupedBeds[ward].length} Occupied
              </div>
            </div>
            <div className="p-6 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {groupedBeds[ward].map(bed => (
                <div 
                  key={bed._id} 
                  className={`border-2 rounded-lg p-4 flex flex-col items-center justify-center transition ${
                    bed.status === 'available' ? 'border-green-500 bg-green-50 cursor-pointer hover:bg-green-100' :
                    bed.status === 'occupied' ? 'border-red-500 bg-red-50' :
                    'border-yellow-500 bg-yellow-50 opacity-75'
                  }`}
                >
                  <span className="text-xl font-black text-gray-800">{bed.bedNumber}</span>
                  <span className={`text-xs font-bold uppercase mt-1 ${
                    bed.status === 'available' ? 'text-green-700' :
                    bed.status === 'occupied' ? 'text-red-700' :
                    'text-yellow-700'
                  }`}>
                    {bed.status}
                  </span>
                  
                  {bed.patient && (
                    <span className="text-xs text-center mt-2 font-semibold text-gray-600 truncate w-full">
                      {bed.patient.name}
                    </span>
                  )}
                  
                  <select 
                    className="mt-3 text-xs border rounded p-1 w-full bg-white text-gray-800"
                    value={bed.status}
                    onChange={(e) => handleStatusChange(bed._id, e.target.value)}
                  >
                    <option value="available">Available</option>
                    <option value="occupied">Occupied</option>
                    <option value="maintenance">Maintenance</option>
                  </select>
                </div>
              ))}
            </div>
          </div>
        ))}
        {Object.keys(groupedBeds).length === 0 && (
          <p className="text-center text-gray-500 py-10">No beds configured. Add a bed to get started.</p>
        )}
      </div>
    </div>
  );
};

export default BedManagement;
