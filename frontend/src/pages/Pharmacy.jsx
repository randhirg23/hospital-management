import React, { useState, useEffect } from 'react';
import { pharmacyAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const Pharmacy = () => {
  const { user } = useAuth();
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: '', category: '', stock: 0, price: 0 });

  useEffect(() => {
    fetchMedicines();
  }, []);

  const fetchMedicines = async () => {
    try {
      const res = await pharmacyAPI.getMedicines();
      setMedicines(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddMedicine = async (e) => {
    e.preventDefault();
    try {
      await pharmacyAPI.addMedicine(formData);
      setShowForm(false);
      setFormData({ name: '', category: '', stock: 0, price: 0 });
      fetchMedicines();
    } catch (err) {
      console.error(err);
    }
  };

  const updateStock = async (id, currentStock, amount) => {
    try {
      await pharmacyAPI.updateStock(id, { stock: currentStock + amount });
      fetchMedicines();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div>Loading Pharmacy...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Hospital Pharmacy & Inventory</h1>
        {(user?.role === 'admin' || user?.role === 'doctor') && (
          <button 
            onClick={() => setShowForm(!showForm)} 
            className="bg-indigo-600 text-white px-4 py-2 rounded shadow hover:bg-indigo-700"
          >
            {showForm ? 'Cancel' : 'Add New Medicine'}
          </button>
        )}
      </div>

      {showForm && (
        <div className="bg-white shadow p-6 rounded-lg mb-8">
          <form onSubmit={handleAddMedicine} className="grid grid-cols-2 gap-4">
            <input type="text" placeholder="Medicine Name" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="border p-2 rounded" required />
            <input type="text" placeholder="Category" value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} className="border p-2 rounded" />
            <input type="number" placeholder="Initial Stock" value={formData.stock} onChange={(e) => setFormData({...formData, stock: e.target.value})} className="border p-2 rounded" required />
            <input type="number" step="0.01" placeholder="Price" value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} className="border p-2 rounded" required />
            <div className="col-span-2">
              <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded w-full">Save Medicine</button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {medicines.map(med => (
          <div key={med._id} className={`bg-white rounded-lg shadow-md p-6 border-l-4 ${med.stock <= med.lowStockAlert ? 'border-red-500 bg-red-50' : 'border-green-500'}`}>
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-xl font-bold text-gray-900">{med.name}</h3>
                <p className="text-sm text-gray-500">{med.category}</p>
              </div>
              <span className="text-lg font-semibold text-gray-700">${med.price}</span>
            </div>
            <div className="mt-4">
              <span className={`text-sm font-bold ${med.stock <= med.lowStockAlert ? 'text-red-600' : 'text-green-600'}`}>
                In Stock: {med.stock} {med.stock <= med.lowStockAlert && '(Low Stock!)'}
              </span>
            </div>
            {(user?.role === 'admin' || user?.role === 'doctor') && (
              <div className="mt-4 flex space-x-2">
                <button onClick={() => updateStock(med._id, med.stock, 10)} className="bg-gray-200 text-gray-800 px-3 py-1 rounded text-sm hover:bg-gray-300">+10</button>
                <button onClick={() => updateStock(med._id, med.stock, -1)} className="bg-gray-200 text-gray-800 px-3 py-1 rounded text-sm hover:bg-gray-300">-1</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Pharmacy;
