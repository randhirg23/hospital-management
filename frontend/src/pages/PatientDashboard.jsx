import React, { useState, useEffect } from 'react';
import { doctorsAPI, appointmentsAPI, wearablesAPI } from '../services/api';
import AppointmentForm from '../components/AppointmentForm';
import LiveQueueBanner from '../components/LiveQueueBanner';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Stethoscope, FileText, Pill, Heart, Activity, Droplet, Video, XCircle, Edit, Star, CheckCircle } from 'lucide-react';

const PatientDashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [wearables, setWearables] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState(null);
  
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [appointmentsResponse, doctorsResponse, wearablesResponse] = await Promise.all([
        appointmentsAPI.getUserAppointments(),
        doctorsAPI.getDoctors(),
        wearablesAPI.getData().catch(() => ({ data: null }))
      ]);
      setAppointments(appointmentsResponse.data);
      setDoctors(doctorsResponse.data);
      setWearables(wearablesResponse.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSyncWearable = async () => {
    try {
      const res = await wearablesAPI.syncData();
      setWearables(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleBookAppointment = () => {
    navigate('/book-appointment');
  };

  const handleEditAppointment = (appointment) => {
    setEditingAppointment(appointment);
    setShowForm(true);
  };

  const handleCancelAppointment = async (appointmentId) => {
    if (window.confirm('Are you sure you want to cancel this appointment?')) {
      try {
        await appointmentsAPI.cancelAppointment(appointmentId);
        fetchData(); // Refresh the list
      } catch (error) {
        console.error('Error canceling appointment:', error);
      }
    }
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditingAppointment(null);
    fetchData();
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingAppointment(null);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending': return <span className="bg-yellow-100/80 text-yellow-800 px-3 py-1 rounded-full text-xs font-bold border border-yellow-200">Pending</span>;
      case 'confirmed': return <span className="bg-blue-100/80 text-blue-800 px-3 py-1 rounded-full text-xs font-bold border border-blue-200 animate-pulse">Confirmed</span>;
      case 'completed': return <span className="bg-emerald-100/80 text-emerald-800 px-3 py-1 rounded-full text-xs font-bold border border-emerald-200">Completed</span>;
      case 'cancelled': return <span className="bg-rose-100/80 text-rose-800 px-3 py-1 rounded-full text-xs font-bold border border-rose-200">Cancelled</span>;
      default: return <span className="bg-gray-100/80 text-gray-800 px-3 py-1 rounded-full text-xs font-bold border border-gray-200">{status}</span>;
    }
  };

  const canEditAppointment = (appointment) => {
    return appointment.status === 'pending' || appointment.status === 'confirmed';
  };

  const canCancelAppointment = (appointment) => {
    return appointment.status === 'pending' || appointment.status === 'confirmed';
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
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-600"></div>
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
      <motion.div variants={itemVariants} className="mb-10 relative">
        <div className="absolute -top-10 -right-10 w-64 h-64 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-float pointer-events-none"></div>
        <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-700 to-indigo-600 tracking-tight">Patient Dashboard</h1>
        <p className="mt-2 text-slate-500 text-lg font-medium">Manage your appointments, health records, and wearable data seamlessly.</p>
      </motion.div>

      <motion.div variants={itemVariants} className="mb-12 grid grid-cols-2 md:grid-cols-5 gap-4 relative z-10">
        <button onClick={handleBookAppointment} className="btn-gradient flex flex-col items-center justify-center p-6 rounded-3xl group shadow-lg shadow-blue-500/20">
          <div className="bg-white/20 p-3 rounded-full mb-3 group-hover:scale-110 transition-transform">
            <Calendar className="w-8 h-8 text-white" />
          </div>
          <span className="font-bold text-sm text-center text-white tracking-wide">Book Appt</span>
        </button>
        <button onClick={() => navigate('/symptom-checker')} className="glass-card flex flex-col items-center justify-center p-6 rounded-3xl transition-all group border border-indigo-100 hover:border-indigo-300 hover:bg-indigo-50/50">
          <div className="bg-indigo-100 p-3 rounded-full mb-3 group-hover:scale-110 transition-transform">
            <Stethoscope className="w-8 h-8 text-indigo-600" />
          </div>
          <span className="font-bold text-sm text-center text-slate-700 tracking-wide">AI Checker</span>
        </button>
        <button onClick={() => navigate('/home-sample')} className="glass-card flex flex-col items-center justify-center p-6 rounded-3xl transition-all group border border-rose-100 hover:border-rose-300 hover:bg-rose-50/50">
          <div className="bg-rose-100 p-3 rounded-full mb-3 group-hover:scale-110 transition-transform">
            <Droplet className="w-8 h-8 text-rose-600" />
          </div>
          <span className="font-bold text-sm text-center text-slate-700 tracking-wide">Lab Tests</span>
        </button>
        <button onClick={() => navigate('/pharmacy')} className="glass-card flex flex-col items-center justify-center p-6 rounded-3xl transition-all group border border-emerald-100 hover:border-emerald-300 hover:bg-emerald-50/50">
          <div className="bg-emerald-100 p-3 rounded-full mb-3 group-hover:scale-110 transition-transform">
            <Pill className="w-8 h-8 text-emerald-600" />
          </div>
          <span className="font-bold text-sm text-center text-slate-700 tracking-wide">Pharmacy</span>
        </button>
        <button onClick={() => navigate('/patient-profile')} className="glass-card flex flex-col items-center justify-center p-6 rounded-3xl transition-all group border border-blue-100 hover:border-blue-300 hover:bg-blue-50/50">
          <div className="bg-blue-100 p-3 rounded-full mb-3 group-hover:scale-110 transition-transform">
            <FileText className="w-8 h-8 text-blue-600" />
          </div>
          <span className="font-bold text-sm text-center text-slate-700 tracking-wide">Records</span>
        </button>
      </motion.div>

      <AnimatePresence>
        {showForm && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-8 overflow-hidden relative z-10"
          >
            <AppointmentForm
              onSuccess={handleFormSuccess}
              onCancel={handleFormCancel}
              editAppointment={editingAppointment}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Live Queue Banners */}
      <motion.div variants={itemVariants} className="relative z-10">
        {appointments.filter(app => {
          const isToday = new Date(app.date).toDateString() === new Date().toDateString();
          const isActive = app.status === 'pending' || app.status === 'confirmed';
          return isToday && isActive;
        }).map(activeApp => (
          <LiveQueueBanner key={activeApp._id} appointmentId={activeApp._id} />
        ))}
      </motion.div>

      <motion.div variants={itemVariants} className="mb-14 relative z-10">
        <h3 className="text-2xl font-extrabold text-slate-800 mb-6 flex items-center">
          <Calendar className="w-6 h-6 mr-3 text-indigo-500" /> Your Appointments
        </h3>
        {appointments.length === 0 ? (
          <div className="glass-panel rounded-3xl p-12 text-center flex flex-col items-center justify-center border-dashed border-2 border-blue-200">
            <Calendar className="w-16 h-16 text-blue-300 mb-4 animate-float" />
            <p className="text-xl font-bold text-slate-700">No appointments scheduled.</p>
            <p className="text-sm text-slate-500 mt-2 font-medium">Book your first appointment using the button above.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {appointments.map((appointment) => (
              <motion.div 
                key={appointment._id} 
                whileHover={{ y: -5 }}
                className="glass-card rounded-3xl p-6 flex flex-col relative overflow-hidden group shadow-[0_4px_20px_rgba(0,0,0,0.03)] border-white/80 border"
              >
                {/* Decorative background accent */}
                <div className={`absolute top-0 left-0 w-full h-1.5 ${appointment.status === 'confirmed' ? 'bg-blue-500' : appointment.status === 'completed' ? 'bg-emerald-500' : appointment.status === 'cancelled' ? 'bg-rose-500' : 'bg-yellow-500'}`}></div>
                
                <div className="flex justify-between items-start mb-5 pt-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center">
                      <Stethoscope className="w-5 h-5 text-slate-600" />
                    </div>
                    <div>
                      <h4 className="text-lg font-bold text-slate-800 leading-tight">Dr. {appointment.doctor.name}</h4>
                      <p className="text-xs text-indigo-600 font-bold uppercase tracking-wide">{appointment.doctor.specialization}</p>
                    </div>
                  </div>
                  {getStatusBadge(appointment.status)}
                </div>
                
                <div className="space-y-3 mb-6 flex-grow bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
                  <div className="flex items-center text-sm text-slate-700 font-medium">
                    <Calendar className="w-4 h-4 mr-2 text-indigo-400" />
                    <span>{new Date(appointment.date).toLocaleDateString()} at {appointment.time}</span>
                  </div>
                  <div className="flex items-center text-sm text-slate-700 font-medium">
                    <Activity className="w-4 h-4 mr-2 text-rose-400" />
                    <span className="capitalize">{appointment.type} • {appointment.priority}</span>
                  </div>
                  <div className="flex items-start text-sm text-slate-700 font-medium">
                    <CheckCircle className="w-4 h-4 mr-2 text-emerald-400 flex-shrink-0 mt-0.5" />
                    <span>Reason: {appointment.reason}</span>
                  </div>
                  {appointment.status === 'pending' || appointment.status === 'confirmed' ? (
                     <div className="mt-3 inline-flex bg-blue-100/50 text-blue-800 px-3 py-1.5 rounded-lg text-xs font-bold items-center border border-blue-200 shadow-sm w-full justify-center">
                       <Clock className="w-3.5 h-3.5 mr-1.5" /> Estimated Wait: {appointment.estimatedWaitTime} mins
                     </div>
                  ) : null}
                </div>

                <div className="flex flex-wrap gap-2 mt-auto">
                  {(appointment.status === 'confirmed' || appointment.status === 'pending') && (
                    <button onClick={() => navigate(`/telemedicine/${appointment._id}`)} className="flex-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-3 py-2.5 rounded-xl text-sm font-bold transition-colors flex items-center justify-center border border-indigo-200">
                      <Video className="w-4 h-4 mr-1.5" /> Tele-Consult
                    </button>
                  )}
                  {appointment.status === 'completed' && (
                    <button onClick={() => {
                      const rating = prompt('Rate your appointment (1-5):', '5');
                      if (rating) alert('Thank you for your feedback! Rating: ' + rating);
                    }} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-2.5 rounded-xl text-sm font-bold transition-colors flex items-center justify-center border border-slate-200">
                      <Star className="w-4 h-4 mr-1.5 text-yellow-500" /> Rate Visit
                    </button>
                  )}
                  {canEditAppointment(appointment) && (
                    <button onClick={() => handleEditAppointment(appointment)} className="bg-yellow-50 hover:bg-yellow-100 text-yellow-700 px-3 py-2.5 rounded-xl text-sm font-bold transition-colors flex items-center justify-center border border-yellow-200 shadow-sm">
                      <Edit className="w-4 h-4" />
                    </button>
                  )}
                  {canCancelAppointment(appointment) && (
                    <button onClick={() => handleCancelAppointment(appointment._id)} className="bg-rose-50 hover:bg-rose-100 text-rose-700 px-3 py-2.5 rounded-xl text-sm font-bold transition-colors flex items-center justify-center border border-rose-200 shadow-sm">
                      <XCircle className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Wearables Section */}
      <motion.div variants={itemVariants} className="glass-panel rounded-[2rem] p-8 mb-14 relative overflow-hidden shadow-xl shadow-slate-200/50 border border-white">
        <div className="absolute -top-32 -right-32 w-96 h-96 bg-gradient-to-br from-blue-300 to-indigo-300 rounded-full blur-3xl opacity-30 pointer-events-none animate-float"></div>

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 relative z-10">
          <div>
            <h3 className="text-3xl font-extrabold text-slate-800 flex items-center tracking-tight">
              <Activity className="mr-3 text-indigo-600 w-8 h-8" /> Smart Health Sync
            </h3>
            <p className="text-slate-500 mt-2 font-medium text-lg">Live telemetry from your connected smartwatch</p>
          </div>
          <button onClick={handleSyncWearable} className="bg-slate-800 hover:bg-slate-900 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-slate-800/30 mt-4 md:mt-0 flex items-center transition-all hover:-translate-y-0.5">
             <Activity className="w-4 h-4 mr-2 animate-pulse" /> Virtual Sync
          </button>
        </div>
        
        {wearables ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
            <div className="bg-white/80 backdrop-blur-xl p-8 rounded-[2rem] border border-white shadow-sm flex items-center justify-between group hover:shadow-lg transition-all hover:-translate-y-1">
              <div>
                <p className="text-xs text-rose-500 font-black uppercase tracking-widest mb-2">Heart Rate</p>
                <div className="flex items-baseline">
                  <span className="text-5xl font-black text-slate-800 tracking-tighter">{wearables.heartRate}</span>
                  <span className="ml-2 text-sm font-bold text-slate-400">BPM</span>
                </div>
              </div>
              <div className="p-4 bg-rose-50 rounded-2xl group-hover:bg-rose-100 transition-colors">
                <Heart className="w-10 h-10 text-rose-500 animate-soft-pulse" />
              </div>
            </div>
            
            <div className="bg-white/80 backdrop-blur-xl p-8 rounded-[2rem] border border-white shadow-sm flex items-center justify-between group hover:shadow-lg transition-all hover:-translate-y-1">
              <div>
                <p className="text-xs text-emerald-500 font-black uppercase tracking-widest mb-2">Daily Steps</p>
                <div className="flex items-baseline">
                  <span className="text-5xl font-black text-slate-800 tracking-tighter">{wearables.steps.toLocaleString()}</span>
                  <span className="ml-2 text-sm font-bold text-slate-400">STEPS</span>
                </div>
              </div>
              <div className="p-4 bg-emerald-50 rounded-2xl group-hover:bg-emerald-100 transition-colors">
                <Activity className="w-10 h-10 text-emerald-500" />
              </div>
            </div>
            
            <div className="bg-white/80 backdrop-blur-xl p-8 rounded-[2rem] border border-white shadow-sm flex items-center justify-between group hover:shadow-lg transition-all hover:-translate-y-1">
              <div>
                <p className="text-xs text-blue-500 font-black uppercase tracking-widest mb-2">Blood Oxygen</p>
                <div className="flex items-baseline">
                  <span className="text-5xl font-black text-slate-800 tracking-tighter">{wearables.bloodOxygen}</span>
                  <span className="ml-2 text-sm font-bold text-slate-400">% SpO2</span>
                </div>
              </div>
              <div className="p-4 bg-blue-50 rounded-2xl group-hover:bg-blue-100 transition-colors">
                <Droplet className="w-10 h-10 text-blue-500" />
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white/60 backdrop-blur-md p-12 rounded-[2rem] text-center border border-white/80 shadow-sm relative z-10">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-white shadow-sm">
              <Activity className="w-10 h-10 text-slate-400" />
            </div>
            <p className="text-slate-800 font-bold text-xl">No wearable data linked.</p>
            <p className="text-base text-slate-500 mt-2 font-medium">Click "Virtual Sync" to simulate a smartwatch connection.</p>
          </div>
        )}
        {wearables?.lastSync && <p className="text-xs text-right mt-6 text-slate-500 font-bold tracking-wide uppercase relative z-10">Last Synced: {new Date(wearables.lastSync).toLocaleString()}</p>}
      </motion.div>

      {/* Available Doctors */}
      <motion.div variants={itemVariants} className="relative z-10">
        <h3 className="text-2xl font-extrabold text-slate-800 mb-6 flex items-center">
          <Stethoscope className="w-6 h-6 mr-3 text-indigo-500" /> Our Top Specialists
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {doctors.map((doctor) => (
            <motion.div 
              key={doctor._id} 
              whileHover={{ y: -5 }}
              className="glass-card rounded-3xl p-6 flex flex-col items-center text-center shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-white/80"
            >
              <div className="w-24 h-24 bg-gradient-to-br from-indigo-100 to-blue-100 rounded-full flex items-center justify-center mb-5 border-[6px] border-white shadow-sm">
                <Stethoscope className="w-10 h-10 text-indigo-600" />
              </div>
              <h4 className="text-xl font-bold text-slate-800">Dr. {doctor.name}</h4>
              <p className="text-sm text-indigo-600 font-black uppercase tracking-widest mt-1 mb-2">{doctor.specialization}</p>
              <p className="text-sm text-slate-500 font-medium mb-5">{doctor.experience} years of clinical experience</p>
              <button onClick={() => navigate('/book-appointment')} className="mt-auto w-full btn-gradient py-3 rounded-xl text-sm font-bold shadow-indigo-500/20 shadow-lg">
                Book with Dr. {doctor.name.split(' ')[0]}
              </button>
            </motion.div>
          ))}
        </div>
      </motion.div>

    </motion.div>
  );
};

// Simple Clock Icon missing from lucide-react import list
const Clock = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
);

export default PatientDashboard;
