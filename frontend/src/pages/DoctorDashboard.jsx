import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { doctorsAPI, appointmentsAPI } from '../services/api';
import AppointmentForm from '../components/AppointmentForm';
import PrescriptionForm from '../components/PrescriptionForm';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Calendar, Activity, CheckCircle, Clock, Video, FileSignature, Pill, Filter, Stethoscope } from 'lucide-react';

const DoctorDashboard = () => {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState(null);
  const [filter, setFilter] = useState('all'); // all, pending, confirmed, completed
  const [prescribingPatientId, setPrescribingPatientId] = useState(null);

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const response = await appointmentsAPI.getUserAppointments();
      setAppointments(response.data);
    } catch (error) {
      console.error('Error fetching appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (appointmentId, status) => {
    try {
      await doctorsAPI.updateAppointmentStatus(appointmentId, status);
      fetchAppointments(); // Refresh the list
    } catch (error) {
      console.error('Error updating appointment status:', error);
    }
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditingAppointment(null);
    fetchAppointments();
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingAppointment(null);
  };

  const filteredAppointments = appointments.filter(appointment => {
    if (filter === 'all') return true;
    return appointment.status === filter;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending': return <span className="bg-yellow-100/80 text-yellow-800 px-3 py-1 rounded-full text-xs font-bold border border-yellow-200 shadow-sm">Pending</span>;
      case 'confirmed': return <span className="bg-blue-100/80 text-blue-800 px-3 py-1 rounded-full text-xs font-bold border border-blue-200 shadow-sm animate-pulse">Confirmed</span>;
      case 'completed': return <span className="bg-emerald-100/80 text-emerald-800 px-3 py-1 rounded-full text-xs font-bold border border-emerald-200 shadow-sm">Completed</span>;
      case 'cancelled': return <span className="bg-rose-100/80 text-rose-800 px-3 py-1 rounded-full text-xs font-bold border border-rose-200 shadow-sm">Cancelled</span>;
      default: return <span className="bg-gray-100/80 text-gray-800 px-3 py-1 rounded-full text-xs font-bold border border-gray-200 shadow-sm">{status}</span>;
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <motion.div 
      className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4 relative">
        <div className="absolute -top-10 -left-10 w-48 h-48 bg-indigo-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-float pointer-events-none"></div>
        <div className="z-10">
          <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-700 to-teal-500 tracking-tight flex items-center">
            <Stethoscope className="w-10 h-10 text-indigo-500 mr-3 animate-soft-pulse" />
            Doctor Dashboard
          </h1>
          <p className="mt-2 text-slate-500 text-lg font-medium">Manage your schedule, patients, and prescriptions efficiently.</p>
        </div>
        <button
          onClick={() => navigate('/pharmacy')}
          className="btn-gradient-green px-6 py-3 rounded-xl flex items-center font-bold text-sm z-10 shadow-lg shadow-teal-500/30"
        >
          <Pill className="w-5 h-5 mr-2" /> Pharmacy Inventory
        </button>
      </motion.div>

      <motion.div variants={itemVariants} className="mb-8 bg-white/50 backdrop-blur-md border border-white rounded-2xl p-2 flex flex-wrap gap-2 shadow-[0_4px_20px_rgba(0,0,0,0.04)] w-max z-10 relative">
        <button onClick={() => setFilter('all')} className={`px-5 py-2 rounded-xl text-sm font-bold transition-all relative overflow-hidden ${filter === 'all' ? 'text-white shadow-md' : 'text-slate-600 hover:bg-white/60'}`}>
          {filter === 'all' && <motion.div layoutId="activeFilter" className="absolute inset-0 bg-slate-800 z-0"></motion.div>}
          <span className="relative z-10">All Patients</span>
        </button>
        <button onClick={() => setFilter('pending')} className={`px-5 py-2 rounded-xl text-sm font-bold transition-all flex items-center relative overflow-hidden ${filter === 'pending' ? 'text-white shadow-md' : 'text-slate-600 hover:bg-white/60'}`}>
          {filter === 'pending' && <motion.div layoutId="activeFilter" className="absolute inset-0 bg-yellow-500 z-0"></motion.div>}
          <Clock className="w-4 h-4 mr-1.5 relative z-10" /> <span className="relative z-10">Pending</span>
        </button>
        <button onClick={() => setFilter('confirmed')} className={`px-5 py-2 rounded-xl text-sm font-bold transition-all flex items-center relative overflow-hidden ${filter === 'confirmed' ? 'text-white shadow-md' : 'text-slate-600 hover:bg-white/60'}`}>
          {filter === 'confirmed' && <motion.div layoutId="activeFilter" className="absolute inset-0 bg-blue-500 z-0"></motion.div>}
          <Calendar className="w-4 h-4 mr-1.5 relative z-10" /> <span className="relative z-10">Confirmed</span>
        </button>
        <button onClick={() => setFilter('completed')} className={`px-5 py-2 rounded-xl text-sm font-bold transition-all flex items-center relative overflow-hidden ${filter === 'completed' ? 'text-white shadow-md' : 'text-slate-600 hover:bg-white/60'}`}>
          {filter === 'completed' && <motion.div layoutId="activeFilter" className="absolute inset-0 bg-emerald-500 z-0"></motion.div>}
          <CheckCircle className="w-4 h-4 mr-1.5 relative z-10" /> <span className="relative z-10">Completed</span>
        </button>
      </motion.div>

      <AnimatePresence>
        {showForm && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-8 overflow-hidden z-10 relative"
          >
            <AppointmentForm
              onSuccess={handleFormSuccess}
              onCancel={handleFormCancel}
              editAppointment={editingAppointment}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {prescribingPatientId && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md"
          >
            <div className="bg-white rounded-3xl shadow-2xl overflow-hidden max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-white/20">
              <PrescriptionForm 
                patientId={prescribingPatientId} 
                onClose={() => setPrescribingPatientId(null)}
                onSuccess={() => {
                  setPrescribingPatientId(null);
                  fetchAppointments();
                }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div variants={itemVariants} className="z-10 relative">
        {filteredAppointments.length === 0 ? (
          <div className="glass-panel rounded-3xl p-16 text-center flex flex-col items-center justify-center border-dashed border-2 border-indigo-200">
            <Users className="w-16 h-16 text-indigo-200 mb-4 animate-float" />
            <h3 className="text-xl font-bold text-slate-700">No Appointments Found</h3>
            <p className="text-slate-500 mt-2 font-medium">There are currently no patients in the '{filter}' queue.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredAppointments.map((appointment) => (
              <motion.div 
                key={appointment._id} 
                whileHover={{ y: -5 }}
                className="glass-card rounded-3xl p-6 flex flex-col relative overflow-hidden group shadow-[0_4px_20px_rgba(0,0,0,0.03)] border-white/80 border"
              >
                <div className={`absolute top-0 left-0 w-2 h-full ${appointment.status === 'confirmed' ? 'bg-blue-500' : appointment.status === 'completed' ? 'bg-emerald-500' : appointment.status === 'cancelled' ? 'bg-rose-500' : 'bg-yellow-500'}`}></div>
                
                <div className="flex justify-between items-start mb-5 pl-3">
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-gradient-to-br from-indigo-50 to-blue-50 rounded-full flex items-center justify-center text-indigo-600 font-black text-xl mr-4 border border-indigo-100 shadow-sm">
                      {appointment.patient.name.charAt(0)}
                    </div>
                    <div>
                      <button 
                        onClick={() => navigate(`/patient/${appointment.patient._id}`)}
                        className="text-lg font-extrabold text-slate-800 hover:text-indigo-600 transition-colors text-left"
                      >
                        {appointment.patient.name}
                      </button>
                      <p className="text-xs text-slate-500 font-medium tracking-wide">ID: {appointment.patient._id.substring(0,8)}</p>
                    </div>
                  </div>
                  {getStatusBadge(appointment.status)}
                </div>
                
                <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-4 mb-6 flex-grow border border-white shadow-[inset_0_2px_4px_rgba(0,0,0,0.02)]">
                  <div className="flex items-center text-sm text-slate-700 font-semibold mb-3">
                    <Calendar className="w-4 h-4 mr-2 text-indigo-500" />
                    {new Date(appointment.date).toLocaleDateString()} at {appointment.time}
                  </div>
                  <div className="flex items-start text-sm text-slate-600 mb-2 font-medium">
                    <Activity className="w-4 h-4 mr-2 mt-0.5 text-rose-500 flex-shrink-0" />
                    <span><strong className="text-slate-800">Reason:</strong> {appointment.reason}</span>
                  </div>
                  {appointment.notes && (
                    <div className="flex items-start text-sm text-slate-500 bg-white/80 p-3 rounded-xl mt-3 border border-slate-100 shadow-sm">
                      <span className="italic">"{appointment.notes}"</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-2 mt-auto">
                  {(appointment.status === 'confirmed' || appointment.status === 'completed') && (
                    <button onClick={() => setPrescribingPatientId(appointment.patient._id)} className="flex-1 bg-gradient-to-r from-purple-500 to-fuchsia-500 hover:from-purple-600 hover:to-fuchsia-600 text-white px-3 py-2.5 rounded-xl text-sm font-bold transition-all shadow-md shadow-purple-500/30 flex items-center justify-center hover:-translate-y-0.5">
                      <FileSignature className="w-4 h-4 mr-1.5" /> Prescribe
                    </button>
                  )}
                  {(appointment.status === 'confirmed' || appointment.status === 'pending') && (
                    <button onClick={() => navigate(`/telemedicine/${appointment._id}`)} className="flex-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-3 py-2.5 rounded-xl text-sm font-bold transition-colors flex items-center justify-center border border-indigo-200">
                      <Video className="w-4 h-4 mr-1.5" /> Consult
                    </button>
                  )}
                  
                  {/* Status Change Buttons */}
                  <div className="w-full flex gap-2 mt-2">
                    {appointment.status === 'pending' && (
                      <>
                        <button onClick={() => handleStatusUpdate(appointment._id, 'confirmed')} className="flex-1 btn-gradient py-2 rounded-xl text-xs font-bold transition-all shadow-blue-500/30">
                          Confirm
                        </button>
                        <button onClick={() => handleStatusUpdate(appointment._id, 'cancelled')} className="flex-1 bg-rose-50 hover:bg-rose-100 text-rose-700 py-2 rounded-xl text-xs font-bold transition-colors border border-rose-200">
                          Decline
                        </button>
                      </>
                    )}
                    {appointment.status === 'confirmed' && (
                      <button onClick={() => handleStatusUpdate(appointment._id, 'completed')} className="w-full btn-gradient-green py-2 rounded-xl text-sm font-bold transition-all shadow-emerald-500/30 flex items-center justify-center">
                        <CheckCircle className="w-4 h-4 mr-1.5" /> Mark as Completed
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default DoctorDashboard;
