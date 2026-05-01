import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { recordsAPI } from '../services/api';

const PatientDetails = () => {
  const { id } = useParams(); // patient ID
  const navigate = useNavigate();
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const [prescriptionForm, setPrescriptionForm] = useState({
    name: '',
    dosage: '',
    frequency: '',
    duration: '',
    notes: ''
  });
  const [medicines, setMedicines] = useState([]);

  useEffect(() => {
    fetchRecord();
  }, [id]);

  const fetchRecord = async () => {
    try {
      const response = await recordsAPI.getPatientRecord(id);
      setRecord(response.data);
    } catch (error) {
      console.error('Error fetching patient record:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddMedicine = () => {
    if (prescriptionForm.name && prescriptionForm.dosage) {
      setMedicines([...medicines, { 
        name: prescriptionForm.name, 
        dosage: prescriptionForm.dosage, 
        frequency: prescriptionForm.frequency, 
        duration: prescriptionForm.duration 
      }]);
      setPrescriptionForm({ ...prescriptionForm, name: '', dosage: '', frequency: '', duration: '' });
    }
  };

  const handleCreatePrescription = async (e) => {
    e.preventDefault();
    try {
      if (medicines.length === 0) {
        alert("Please add at least one medicine.");
        return;
      }
      const payload = {
        medicines,
        notes: prescriptionForm.notes
      };
      await recordsAPI.addPrescription(id, payload);
      setMedicines([]);
      setPrescriptionForm({ name: '', dosage: '', frequency: '', duration: '', notes: '' });
      fetchRecord(); // Refresh to show new prescription
    } catch (error) {
      console.error('Error adding prescription:', error);
    }
  };

  if (loading) return <div>Loading Patient Details...</div>;
  if (!record) return <div>No record found.</div>;

  return (
    <div className="max-w-7xl mx-auto py-8">
      <button onClick={() => navigate(-1)} className="mb-4 text-blue-600 hover:text-blue-800 font-medium">
        &larr; Back
      </button>

      <div className="bg-white shadow overflow-hidden sm:rounded-lg mb-8">
        <div className="px-4 py-5 sm:px-6">
          <h3 className="text-xl leading-6 font-bold text-gray-900">Patient: {record.patient?.name}</h3>
          <p className="mt-1 max-w-2xl text-sm text-gray-500">{record.patient?.email} | Age: {record.patient?.age} | {record.patient?.gender}</p>
        </div>
        <div className="border-t border-gray-200">
          <dl>
            <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Allergies</dt>
              <dd className="mt-1 text-sm text-red-600 font-semibold sm:mt-0 sm:col-span-2">
                {record.allergies?.length > 0 ? record.allergies.join(', ') : 'None'}
              </dd>
            </div>
            <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6 border-b">
              <dt className="text-sm font-medium text-gray-500">Chronic Diseases</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                {record.chronicDiseases?.length > 0 ? record.chronicDiseases.join(', ') : 'None'}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Prescription Form */}
        <div className="bg-white shadow sm:rounded-lg p-6">
          <h4 className="text-lg font-bold text-gray-900 mb-4">Write New Prescription</h4>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <input type="text" placeholder="Medicine Name" value={prescriptionForm.name} onChange={(e) => setPrescriptionForm({...prescriptionForm, name: e.target.value})} className="border p-2 rounded" />
              <input type="text" placeholder="Dosage (e.g. 500mg)" value={prescriptionForm.dosage} onChange={(e) => setPrescriptionForm({...prescriptionForm, dosage: e.target.value})} className="border p-2 rounded" />
              <input type="text" placeholder="Frequency (e.g. 1-0-1)" value={prescriptionForm.frequency} onChange={(e) => setPrescriptionForm({...prescriptionForm, frequency: e.target.value})} className="border p-2 rounded" />
              <input type="text" placeholder="Duration (e.g. 5 days)" value={prescriptionForm.duration} onChange={(e) => setPrescriptionForm({...prescriptionForm, duration: e.target.value})} className="border p-2 rounded" />
            </div>
            <button type="button" onClick={handleAddMedicine} className="bg-gray-800 text-white px-4 py-2 rounded text-sm w-full">Add Medicine to List</button>
            
            {medicines.length > 0 && (
              <ul className="list-disc pl-5 bg-gray-50 p-2 rounded">
                {medicines.map((m, i) => (
                  <li key={i} className="text-sm">{m.name} - {m.dosage} ({m.frequency}) for {m.duration} <button onClick={() => setMedicines(medicines.filter((_, idx) => idx !== i))} className="text-red-500 ml-2 text-xs">remove</button></li>
                ))}
              </ul>
            )}

            <textarea placeholder="Additional Notes / Advice" rows="3" value={prescriptionForm.notes} onChange={(e) => setPrescriptionForm({...prescriptionForm, notes: e.target.value})} className="border w-full p-2 rounded"></textarea>
            
            <button onClick={handleCreatePrescription} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded w-full">
              Submit Final Prescription
            </button>
          </div>
        </div>

        {/* Previous Prescriptions View */}
        <div className="bg-white shadow sm:rounded-lg p-6">
          <h4 className="text-lg font-bold text-gray-900 mb-4">Past Prescriptions</h4>
          <div className="space-y-4 max-h-96 overflow-y-auto">
             {record.prescriptions?.slice().reverse().map((px, i) => (
               <div key={i} className="border border-gray-200 rounded p-4">
                  <div className="flex justify-between text-sm text-gray-500 mb-2">
                    <span className="font-semibold text-gray-800">Dr. {px.doctor?.name}</span>
                    <span>{new Date(px.date).toLocaleDateString()}</span>
                  </div>
                  <ul className="text-sm space-y-1 mb-2">
                    {px.medicines.map((m, j) => (
                      <li key={j}>• {m.name} ({m.dosage}) - {m.frequency} x {m.duration}</li>
                    ))}
                  </ul>
                  {px.notes && <p className="text-xs text-gray-600 bg-gray-50 p-1"><strong>Note:</strong> {px.notes}</p>}
               </div>
             ))}
             {record.prescriptions?.length === 0 && <p className="text-sm text-gray-500">No previous history.</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientDetails;
