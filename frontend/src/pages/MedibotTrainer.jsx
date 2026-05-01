import React, { useState, useEffect } from 'react';
import { botAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';

const MedibotTrainer = () => {
  const navigate = useNavigate();
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ 
    keywords: '', 
    response: '', 
    action_type: '', 
    action_payload: '' 
  });

  useEffect(() => {
    fetchRules();
  }, []);

  const fetchRules = async () => {
    try {
      const res = await botAPI.getRules();
      setRules(res.data);
    } catch (err) {
      console.error('Error fetching bot rules:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddRule = async (e) => {
    e.preventDefault();
    try {
      await botAPI.createRule(formData);
      setShowForm(false);
      setFormData({ keywords: '', response: '', action_type: '', action_payload: '' });
      fetchRules();
    } catch (err) {
      console.error('Error creating rule:', err);
      alert('Failed to train rule.');
    }
  };

  const handleDeleteRule = async (id) => {
    if(window.confirm('Are you sure you want to remove this trained response?')) {
      try {
        await botAPI.deleteRule(id);
        fetchRules();
      } catch (err) {
        console.error('Error deleting rule', err);
      }
    }
  };

  if (loading) return <div className="text-center py-10">Loading AI Core...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">🧠 Medibot Training Hub</h1>
          <p className="mt-2 text-gray-600">Teach the AI Native Chatbot how to respond to patient inquiries.</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md transition shadow flex items-center border-0"
        >
          <span className="mr-2">➕</span> {showForm ? 'Cancel' : 'Train New Response'}
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200 mb-8 border-l-4 border-l-indigo-500">
          <h3 className="text-lg font-bold mb-4 text-indigo-800">Add New NLP Trigger Rule</h3>
          <form onSubmit={handleAddRule} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="col-span-1 md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Keywords (Comma Separated) *</label>
              <input 
                type="text" 
                required 
                placeholder="e.g. fever, temperature, hot" 
                value={formData.keywords} 
                onChange={(e) => setFormData({...formData, keywords: e.target.value})} 
                className="block w-full border border-gray-300 rounded p-3 bg-gray-50 focus:bg-white" 
              />
              <p className="text-xs text-gray-500 mt-1">If the patient types any of these words, this rule triggers.</p>
            </div>
            
            <div className="col-span-1 md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Bot Response Output *</label>
              <textarea 
                required 
                rows="3"
                placeholder="e.g. Please book an appointment with our general physician." 
                value={formData.response} 
                onChange={(e) => setFormData({...formData, response: e.target.value})} 
                className="block w-full border border-gray-300 rounded p-3 bg-gray-50 focus:bg-white" 
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">UI Action Type (Optional)</label>
              <select 
                value={formData.action_type} 
                onChange={(e) => setFormData({...formData, action_type: e.target.value})} 
                className="block w-full border border-gray-300 rounded p-3 bg-gray-50"
              >
                <option value="">None</option>
                <option value="NAVIGATE">Navigate to Page</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Action Payload (Optional Route)</label>
              <input 
                type="text" 
                placeholder="e.g. /pharmacy or /book-appointment" 
                value={formData.action_payload} 
                onChange={(e) => setFormData({...formData, action_payload: e.target.value})} 
                className="block w-full border border-gray-300 rounded p-3 bg-gray-50" 
              />
            </div>

            <div className="col-span-1 md:col-span-2 flex justify-end">
              <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 shadow font-bold text-lg">
                Inject Knowledge into Bot
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Existing Rules Visualized */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {rules.length === 0 ? (
          <div className="col-span-3 text-center py-12 text-gray-500 bg-gray-50 rounded-lg border border-dashed border-gray-300">
            No trained responses found yet! The bot is falling back to hardcoded defaults.
          </div>
        ) : (
          rules.map(rule => (
            <div key={rule._id} className="bg-white rounded-xl shadow border border-gray-200 overflow-hidden flex flex-col relative group">
              <div className="p-5 flex-1">
                <div className="flex flex-wrap gap-2 mb-4">
                  {rule.keywords.map((kw, i) => (
                    <span key={i} className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full font-semibold">
                      {kw}
                    </span>
                  ))}
                </div>
                <div className="bg-gray-50 p-3 rounded border border-gray-100 text-gray-800 text-sm mb-4">
                  " {rule.response} "
                </div>
                {rule.action_type && (
                  <div className="text-xs font-bold text-gray-500 space-y-1">
                    <div>Action: <span className="text-purple-600">{rule.action_type}</span></div>
                    <div>Target: <span className="text-purple-600">{rule.action_payload}</span></div>
                  </div>
                )}
              </div>
              <div className="bg-gray-100 px-5 py-3 border-t">
                <button 
                  onClick={() => handleDeleteRule(rule._id)}
                  className="text-red-600 hover:text-red-800 text-sm font-semibold flex items-center w-full justify-center group-hover:bg-red-50 py-1 rounded transition"
                >
                  <span className="mr-1">🗑️</span> Delete Rule
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default MedibotTrainer;
