import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { recordsAPI, insuranceAPI, familyAPI } from '../services/api';
import { QRCodeSVG } from 'qrcode.react';

const PatientProfile = () => {
  const { user } = useAuth();
  const [record, setRecord] = useState(null);
  const [insurance, setInsurance] = useState(null);
  const [family, setFamily] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({ allergies: '', chronicDiseases: '' });
  
  // Show states for new forms
  const [showInsForm, setShowInsForm] = useState(false);
  const [insData, setInsData] = useState({ provider: '', policyNumber: '', groupNumber: '', expirationDate: '' });
  
  const [showFamForm, setShowFamForm] = useState(false);
  const [famData, setFamData] = useState({ name: '', relation: '', age: '' });

  useEffect(() => {
    fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      const [recordRes, insRes, famRes] = await Promise.all([
        recordsAPI.getPatientRecord(user._id),
        insuranceAPI.getInsurance().catch(() => ({ data: null })),
        familyAPI.getMembers().catch(() => ({ data: [] }))
      ]);
      setRecord(recordRes.data);
      setInsurance(insRes.data);
      setFamily(famRes.data || []);
      setFormData({
        allergies: recordRes.data.allergies.join(', '),
        chronicDiseases: recordRes.data.chronicDiseases.join(', ')
      });
    } catch (error) {
      console.error('Error fetching patient data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        allergies: formData.allergies.split(',').map(item => item.trim()).filter(i => i),
        chronicDiseases: formData.chronicDiseases.split(',').map(item => item.trim()).filter(i => i)
      };
      await recordsAPI.updatePatientInfo(user._id, payload);
      setEditing(false);
      fetchData();
    } catch (error) {
      console.error('Error updating patient record:', error);
    }
  };

  const handleSaveInsurance = async (e) => {
    e.preventDefault();
    try {
      await insuranceAPI.addInsurance(insData);
      setShowInsForm(false);
      fetchData();
    } catch (error) {
      console.error(error);
    }
  };

  const handleAddFamily = async (e) => {
    e.preventDefault();
    try {
      await familyAPI.addMember(famData);
      setShowFamForm(false);
      fetchData();
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) return <div>Loading Profile...</div>;
  if (!record) return <div>No record found.</div>;

  return (
    <div className="max-w-5xl mx-auto py-8">
      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <div className="px-4 py-5 sm:px-6 flex justify-between items-center bg-blue-600 text-white">
          <div className="flex flex-col">
            <h3 className="text-xl leading-6 font-bold">Comprehensive Medical Record</h3>
            <p className="mt-1 max-w-2xl text-sm">Personal details and comprehensive health history.</p>
          </div>
          <div className="flex items-center space-x-6">
            <div className="hidden sm:block bg-white p-2 rounded shadow transform rotate-3">
              <QRCodeSVG value={user?._id || "unknown"} size={60} level={"H"} />
            </div>
            <button 
              onClick={() => setEditing(!editing)}
              className="bg-white text-blue-600 px-4 py-2 rounded-md font-semibold hover:bg-gray-100"
            >
              {editing ? 'Cancel' : 'Edit Info'}
            </button>
          </div>
        </div>

        <div className="border-t border-gray-200">
          <dl>
            {/* Patient Info */}
            <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6 border-b">
              <dt className="text-sm font-medium text-gray-500">Full Name</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{user.name}</dd>
            </div>
            <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6 border-b">
              <dt className="text-sm font-medium text-gray-500">Contact</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{user.email} | {user.phone}</dd>
            </div>

            {/* Medical Info */}
            {editing ? (
              <div className="px-4 py-5 sm:px-6 bg-yellow-50">
                <form onSubmit={handleUpdate} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Allergies (comma separated)</label>
                    <input 
                      type="text" 
                      value={formData.allergies} 
                      onChange={(e) => setFormData({...formData, allergies: e.target.value})} 
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Chronic Diseases (comma separated)</label>
                    <input 
                      type="text" 
                      value={formData.chronicDiseases} 
                      onChange={(e) => setFormData({...formData, chronicDiseases: e.target.value})} 
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                    />
                  </div>
                  <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-md shadow hover:bg-blue-700">Save Changes</button>
                </form>
              </div>
            ) : (
              <>
                <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6 border-b">
                  <dt className="text-sm font-medium text-gray-500">Known Allergies</dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                    {record.allergies?.length > 0 ? record.allergies.join(', ') : 'None Reported'}
                  </dd>
                </div>
                <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6 border-b">
                  <dt className="text-sm font-medium text-gray-500">Chronic Conditions</dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                     {record.chronicDiseases?.length > 0 ? record.chronicDiseases.join(', ') : 'None Reported'}
                  </dd>
                </div>
              </>
            )}

            {/* Prescriptions */}
            <div className="bg-gray-50 px-4 py-5 sm:px-6 border-b">
              <h4 className="text-lg font-medium text-gray-900 mb-4">Past Prescriptions</h4>
              {record.prescriptions?.length > 0 ? (
                <ul className="space-y-4">
                  {record.prescriptions.map((px, i) => (
                    <li key={i} className="bg-white rounded-lg shadow px-4 py-4 border border-gray-200">
                      <div className="flex justify-between items-center mb-2 border-b pb-2">
                        <span className="font-semibold text-blue-800">Dr. {px.doctor?.name} ({px.doctor?.specialization})</span>
                        <span className="text-sm text-gray-500">{new Date(px.date).toLocaleDateString()}</span>
                      </div>
                      <div className="mb-2">
                        <span className="font-medium text-sm text-gray-700">Medicines:</span>
                        <ul className="list-disc pl-5 mt-1">
                          {px.medicines.map((m, j) => (
                            <li key={j} className="text-sm text-gray-800">{m.name} - {m.dosage} ({m.frequency}) for {m.duration}</li>
                          ))}
                        </ul>
                      </div>
                      {px.notes && <div className="text-sm text-gray-600"><span className="font-medium">Notes:</span> {px.notes}</div>}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-gray-500">No previous prescriptions recorded.</p>
              )}
            </div>

          {/* Insurance Profile */}
            <div className="bg-white px-4 py-5 sm:px-6 border-b">
              <div className="flex justify-between items-center mb-4">
                <h4 className="text-lg font-medium text-gray-900">Health Insurance</h4>
                <button 
                  onClick={() => setShowInsForm(!showInsForm)} 
                  className="bg-gray-200 text-gray-800 px-3 py-1 rounded text-sm font-semibold hover:bg-gray-300"
                >
                  {showInsForm ? 'Cancel' : (insurance ? 'Update Insurance' : '+ Add Insurance')}
                </button>
              </div>
              
              {showInsForm && (
                <form onSubmit={handleSaveInsurance} className="bg-blue-50 p-4 rounded-lg space-y-3 mb-4 border border-blue-200">
                  <div className="grid grid-cols-2 gap-4">
                    <input type="text" placeholder="Provider Name" value={insData.provider} onChange={e => setInsData({...insData, provider: e.target.value})} className="border p-2 rounded" required />
                    <input type="text" placeholder="Policy Number" value={insData.policyNumber} onChange={e => setInsData({...insData, policyNumber: e.target.value})} className="border p-2 rounded" required />
                    <input type="text" placeholder="Group Number" value={insData.groupNumber} onChange={e => setInsData({...insData, groupNumber: e.target.value})} className="border p-2 rounded" />
                    <input type="date" value={insData.expirationDate} onChange={e => setInsData({...insData, expirationDate: e.target.value})} className="border p-2 rounded" />
                  </div>
                  <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded shadow text-sm hover:bg-blue-700">Save Insurance</button>
                </form>
              )}

              {insurance ? (
                <div className="bg-green-50 rounded-lg p-4 flex justify-between items-center border border-green-200">
                  <div>
                    <h5 className="font-bold text-green-900">{insurance.provider}</h5>
                    <p className="text-sm text-green-800">Policy: {insurance.policyNumber} | Group: {insurance.groupNumber || 'N/A'}</p>
                    {insurance.expirationDate && <p className="text-sm text-green-800">Expires: {new Date(insurance.expirationDate).toLocaleDateString()}</p>}
                  </div>
                  <span className="bg-green-600 text-white px-3 py-1 rounded-full text-xs font-bold uppercase">{insurance.status}</span>
                </div>
              ) : (
                !showInsForm && <p className="text-sm text-gray-500">No active insurance on file.</p>
              )}
            </div>

            {/* Family Members */}
            <div className="bg-gray-50 px-4 py-5 sm:px-6 border-b">
              <div className="flex justify-between items-center mb-4">
                <h4 className="text-lg font-medium text-gray-900">Family Members</h4>
                <button 
                  onClick={() => setShowFamForm(!showFamForm)} 
                  className="bg-gray-200 text-gray-800 px-3 py-1 rounded text-sm font-semibold hover:bg-gray-300"
                >
                  {showFamForm ? 'Cancel' : '+ Add Dependant'}
                </button>
              </div>

              {showFamForm && (
                <form onSubmit={handleAddFamily} className="bg-indigo-50 p-4 rounded-lg space-y-3 mb-4 border border-indigo-200">
                  <div className="grid grid-cols-3 gap-4">
                    <input type="text" placeholder="Full Name" value={famData.name} onChange={e => setFamData({...famData, name: e.target.value})} className="border p-2 rounded" required />
                    <input type="text" placeholder="Relation (e.g. Son, Wife)" value={famData.relation} onChange={e => setFamData({...famData, relation: e.target.value})} className="border p-2 rounded" required />
                    <input type="number" placeholder="Age" value={famData.age} onChange={e => setFamData({...famData, age: e.target.value})} className="border p-2 rounded" required />
                  </div>
                  <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded shadow text-sm hover:bg-indigo-700">Save Dependent</button>
                </form>
              )}

              {family.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {family.map(mem => (
                    <div key={mem._id} className="bg-white p-3 rounded shadow-sm border border-gray-200">
                      <p className="font-bold text-gray-900">{mem.name}</p>
                      <p className="text-sm text-gray-600">{mem.relation} • {mem.age} yrs old</p>
                    </div>
                  ))}
                </div>
              ) : (
                !showFamForm && <p className="text-sm text-gray-500">No family members linked.</p>
              )}
            </div>

            <div className="bg-white px-4 py-5 sm:px-6 flex justify-between">
              <button onClick={() => window.print()} className="bg-gray-800 text-white px-4 py-2 rounded shadow hover:bg-gray-700">
                Download PDF
              </button>
            </div>
            
          </dl>
        </div>
      </div>
    </div>
  );
};

export default PatientProfile;
