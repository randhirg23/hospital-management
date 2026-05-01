import React, { useState, useEffect } from 'react';
import { labsAPI } from '../services/api';

const HomeSample = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ testType: '', address: '', date: '' });
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const res = await labsAPI.getRequests();
      setRequests(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await labsAPI.requestHomeSample(formData);
      setShowForm(false);
      setFormData({ testType: '', address: '', date: '' });
      fetchRequests();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Home Sample Collection</h1>
          <p className="text-gray-600">Request lab tests right from the comfort of your home.</p>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="bg-purple-600 text-white px-6 py-2 rounded shadow hover:bg-purple-700"
        >
          {showForm ? 'Cancel Request' : 'Book Home Collection'}
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow border border-gray-200 mb-8">
          <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
            <div>
              <label className="block text-sm font-medium text-gray-700">Test Required</label>
              <select 
                value={formData.testType} 
                onChange={(e) => setFormData({...formData, testType: e.target.value})}
                className="mt-1 block w-full border border-gray-300 rounded p-2"
                required
              >
                <option value="">Select Test Type</option>
                <option value="Complete Blood Count (CBC)">Complete Blood Count (CBC)</option>
                <option value="Blood Sugar Fasting">Blood Sugar Fasting</option>
                <option value="Thyroid Profile">Thyroid Profile</option>
                <option value="Lipid Profile">Lipid Profile</option>
                <option value="Urinalysis">Urinalysis</option>
                <option value="Comprehensive Metabolic Panel">Comprehensive Metabolic Panel</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Collection Date</label>
              <input 
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({...formData, date: e.target.value})}
                className="mt-1 block w-full border border-gray-300 rounded p-2"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Full Home Address</label>
              <textarea 
                rows="3"
                value={formData.address}
                onChange={(e) => setFormData({...formData, address: e.target.value})}
                className="mt-1 block w-full border border-gray-300 rounded p-2"
                placeholder="Include apartment, street, city..."
                required
              ></textarea>
            </div>
            <button type="submit" className="w-full bg-purple-600 text-white py-2 rounded hover:bg-purple-700">Submit Request</button>
          </form>
        </div>
      )}

      <h2 className="text-xl font-bold mb-4">Your Past & Pending Requests</h2>
      <div className="space-y-4">
        {requests.map(req => (
          <div key={req._id} className="bg-white p-4 rounded shadow border-l-4 border-purple-500 flex justify-between items-center">
            <div>
              <h3 className="font-bold text-gray-800">{req.testType}</h3>
              <p className="text-sm text-gray-600">Address: {req.address}</p>
              <p className="text-sm text-gray-600">Date: {new Date(req.date).toLocaleDateString()}</p>
            </div>
            <span className={`px-3 py-1 rounded text-sm font-bold capitalize ${
              req.status === 'completed' ? 'bg-green-100 text-green-800' :
              req.status === 'cancelled' ? 'bg-red-100 text-red-800' :
              'bg-yellow-100 text-yellow-800'
            }`}>
              {req.status}
            </span>
          </div>
        ))}
        {requests.length === 0 && <p className="text-gray-500">No home sample collections requested yet.</p>}
      </div>

    </div>
  );
};

export default HomeSample;
