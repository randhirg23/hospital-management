import React, { useState, useEffect } from 'react';
import { staffAPI } from '../services/api';

const StaffManagement = () => {
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ 
    name: '', role: 'Nurse', department: '', shift: 'Morning', baseSalary: '' 
  });

  useEffect(() => {
    fetchStaff();
  }, []);

  const fetchStaff = async () => {
    try {
      const res = await staffAPI.getStaff();
      setStaffList(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddStaff = async (e) => {
    e.preventDefault();
    try {
      await staffAPI.addStaff(formData);
      setShowForm(false);
      setFormData({ name: '', role: 'Nurse', department: '', shift: 'Morning', baseSalary: '' });
      fetchStaff();
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAttendance = async (id, status) => {
    try {
      await staffAPI.markAttendance(id, { status });
      fetchStaff();
    } catch (err) {
      console.error(err);
    }
  };

  // Helper to calculate this month's salary based on attendance
  const calculateCurrentSalary = (staff) => {
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    
    let presentCount = 0;
    
    staff.attendance.forEach(record => {
      const d = new Date(record.date);
      if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
        if (record.status === 'Present') presentCount += 1;
        if (record.status === 'Half-Day') presentCount += 0.5;
      }
    });

    // Assume 30 working days standard for simplicty to show deduction scaling
    const dailyRate = staff.baseSalary / 30;
    // Salary equals base minus absent days (base forms ceiling if presentCount > 30)
    let calculated = presentCount * dailyRate;
    if (calculated > staff.baseSalary) calculated = staff.baseSalary;
    
    return Math.round(calculated);
  };

  if (loading) return <div>Loading Staff Engine...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Hospital Staff & Payroll</h1>
          <p className="mt-2 text-gray-600">Track attendance, shifts, and dynamic payrolls.</p>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="bg-indigo-600 text-white px-4 py-2 rounded shadow hover:bg-indigo-700"
        >
          {showForm ? 'Cancel' : '+ Onboard New Staff'}
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow border border-gray-200 mb-8">
          <form onSubmit={handleAddStaff} className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
            <div>
              <label className="block text-sm font-medium text-gray-700">Full Name</label>
              <input type="text" required value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="mt-1 block w-full border border-gray-300 rounded p-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Role</label>
              <select value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})} className="mt-1 block w-full border border-gray-300 rounded p-2">
                <option value="Nurse">Nurse</option>
                <option value="Receptionist">Receptionist</option>
                <option value="Technician">Technician</option>
                <option value="Janitor">Janitor</option>
                <option value="Security">Security</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Department</label>
              <input type="text" required placeholder="e.g. ICU, General" value={formData.department} onChange={(e) => setFormData({...formData, department: e.target.value})} className="mt-1 block w-full border border-gray-300 rounded p-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Shift</label>
              <select value={formData.shift} onChange={(e) => setFormData({...formData, shift: e.target.value})} className="mt-1 block w-full border border-gray-300 rounded p-2">
                <option value="Morning">Morning</option>
                <option value="Evening">Evening</option>
                <option value="Night">Night</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Monthly Base Salary ($)</label>
              <input type="number" required placeholder="e.g. 5000" value={formData.baseSalary} onChange={(e) => setFormData({...formData, baseSalary: e.target.value})} className="mt-1 block w-full border border-gray-300 rounded p-2" />
            </div>
            <div>
              <button type="submit" className="w-full bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 font-bold border border-green-600">Register Staff</button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white shadow overflow-hidden sm:rounded-md border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-800 text-white">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Employee</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Department / Shift</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Base Salary</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider border-l border-gray-600">Est. Payout (Current Month)</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider border-l border-gray-600">Today's Check-In</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {staffList.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-6 py-8 text-center text-gray-500">No staff members found.</td>
              </tr>
            ) : (
              staffList.map((staff) => {
                const todayAttendance = staff.attendance.find(a => 
                  new Date(a.date).toDateString() === new Date().toDateString()
                );

                return (
                  <tr key={staff._id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-bold text-gray-900">{staff.name}</div>
                      <div className="text-sm text-indigo-600 font-medium">{staff.role}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                      <div className="font-semibold">{staff.department}</div>
                      <div className="text-gray-500">{staff.shift} Shift</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">
                      ${staff.baseSalary.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap border-l">
                      <span className="bg-green-100 text-green-800 font-bold px-3 py-1 rounded text-sm">
                        ${calculateCurrentSalary(staff).toLocaleString()}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap border-l">
                      {todayAttendance ? (
                        <span className={`px-3 py-1 text-sm rounded font-bold ${
                          todayAttendance.status === 'Present' ? 'bg-green-100 text-green-800' :
                          todayAttendance.status === 'Half-Day' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {todayAttendance.status}
                        </span>
                      ) : (
                        <div className="flex space-x-1">
                          <button onClick={() => handleMarkAttendance(staff._id, 'Present')} className="bg-green-500 hover:bg-green-600 text-white text-xs px-2 py-1 rounded">Present</button>
                          <button onClick={() => handleMarkAttendance(staff._id, 'Half-Day')} className="bg-yellow-500 hover:bg-yellow-600 text-white text-xs px-2 py-1 rounded">Half</button>
                          <button onClick={() => handleMarkAttendance(staff._id, 'Absent')} className="bg-red-500 hover:bg-red-600 text-white text-xs px-2 py-1 rounded">Absent</button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StaffManagement;
