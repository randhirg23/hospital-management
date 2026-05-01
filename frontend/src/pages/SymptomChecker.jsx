import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { symptomsAPI } from '../services/api';

const SymptomChecker = () => {
  const navigate = useNavigate();
  const [symptomInput, setSymptomInput] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const predefinedSymptoms = [
    "Headache", "Fever", "Cough", "Chest pain", 
    "Dizziness", "Nausea", "Fatigue", "Skin rash", 
    "Joint pain", "Palpitations", "Breathing difficulty"
  ];

  const handleToggleSymptom = (symp) => {
    if (symptomInput.includes(symp)) {
      setSymptomInput(symptomInput.replace(symp + ', ', '').replace(symp, '').trim());
    } else {
      setSymptomInput(symptomInput ? `${symptomInput}, ${symp}` : symp);
    }
  };

  const handleCheck = async (e) => {
    e.preventDefault();
    if (!symptomInput.trim()) return;

    setLoading(true);
    try {
      const res = await symptomsAPI.checkSymptoms(symptomInput);
      setResult(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">AI Symptom Checker</h1>
        <p className="mt-4 text-lg text-gray-600">Describe your symptoms to receive an instant basic analysis and department recommendation.</p>
      </div>

      <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden mb-8">
        <div className="p-6 sm:p-10">
          <label className="block text-sm font-medium text-gray-700 mb-4">Quick Select Common Symptoms:</label>
          <div className="flex flex-wrap gap-2 mb-8">
            {predefinedSymptoms.map((symp, i) => (
              <button
                key={i}
                onClick={() => handleToggleSymptom(symp)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  symptomInput.includes(symp) ? 'bg-indigo-600 text-white shadow-md' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {symp}
              </button>
            ))}
          </div>

          <form onSubmit={handleCheck}>
            <label className="block text-sm font-medium text-gray-700 mb-2">Or Describe How You Feel:</label>
            <textarea
              className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-4 border"
              rows="4"
              placeholder="E.g. I have a severe headache and have been feeling nauseous since morning..."
              value={symptomInput}
              onChange={(e) => setSymptomInput(e.target.value)}
            ></textarea>
            
            <div className="mt-6">
              <button
                type="submit"
                disabled={loading || !symptomInput}
                className={`w-full py-3 px-4 outline-none rounded-lg text-white font-bold text-lg shadow-lg ${
                  loading || !symptomInput ? 'bg-indigo-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-xl transition-all'
                }`}
              >
                {loading ? 'Analyzing...' : 'Analyze Symptoms'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {result && (
        <div className={`rounded-xl shadow-lg p-8 border-l-8 animate-fade-in-up ${result.emergencyAlert ? 'border-red-600 bg-red-50' : 'border-indigo-600 bg-white'}`}>
          <h2 className="text-2xl font-bold mb-4 flex items-center">
            {result.emergencyAlert ? '⚠️ Emergency Alert' : '🩺 Assessment Results'}
          </h2>
          <div className="space-y-4">
            <div>
              <p className="text-sm text-gray-500 font-semibold uppercase tracking-wider">Analysis</p>
              <p className={`text-lg mt-1 ${result.emergencyAlert ? 'text-red-700 font-bold' : 'text-gray-800'}`}>{result.diagnosis}</p>
            </div>
            
            <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-gray-200">
              <div>
                <p className="text-sm text-gray-500 font-semibold uppercase tracking-wider">Recommended Category</p>
                <p className="text-xl font-bold text-indigo-700 mt-1">{result.recommendedDepartment}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 font-semibold uppercase tracking-wider">Triage Priority</p>
                <p className="text-xl font-bold text-indigo-700 mt-1 capitalize">{result.suggestedPriority}</p>
              </div>
            </div>

            <div className="mt-8">
              <button
                onClick={() => navigate('/book-appointment')}
                className="w-full bg-gray-900 text-white rounded-lg px-4 py-3 font-semibold hover:bg-gray-800 transition"
              >
                Proceed to Book an Appointment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SymptomChecker;
