import React, { useState, useEffect } from 'react';
import { adminAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, UserPlus, DollarSign, Calendar, AlertCircle, FileText, Activity, BrainCircuit, UsersRound, BedDouble, Pill, ShieldAlert } from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await adminAPI.getStats();
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching admin stats:', error);
    } finally {
      setLoading(false);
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

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-indigo-600"></div>
    </div>
  );

  return (
    <motion.div 
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.div variants={itemVariants} className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-float pointer-events-none"></div>
        <div className="absolute top-0 left-0 w-64 h-64 bg-pink-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-float pointer-events-none" style={{ animationDelay: '2s' }}></div>
        
        <div className="z-10">
          <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-slate-800 to-indigo-800 flex items-center">
            <Activity className="w-10 h-10 text-indigo-600 mr-3 animate-soft-pulse" />
            Hospital Command Center
          </h1>
          <p className="mt-2 text-slate-500 font-medium text-lg">Real-time telemetry and operational overview</p>
        </div>
        
        <div className="flex flex-wrap gap-3 z-10">
          <button
            onClick={() => navigate('/bot-trainer')}
            className="bg-white hover:bg-slate-50 text-slate-700 px-4 py-2.5 rounded-xl transition-all shadow-sm hover:shadow-md flex items-center border border-slate-200 group"
          >
            <BrainCircuit className="w-5 h-5 mr-2 text-purple-600 group-hover:scale-110 transition-transform" /> AI Bot Setup
          </button>
          <button
            onClick={() => navigate('/staff')}
            className="bg-white hover:bg-slate-50 text-slate-700 px-4 py-2.5 rounded-xl transition-all shadow-sm hover:shadow-md flex items-center border border-slate-200 group"
          >
            <UsersRound className="w-5 h-5 mr-2 text-blue-600 group-hover:scale-110 transition-transform" /> Staff & Payroll
          </button>
          <button
            onClick={() => navigate('/beds')}
            className="bg-white hover:bg-slate-50 text-slate-700 px-4 py-2.5 rounded-xl transition-all shadow-sm hover:shadow-md flex items-center border border-slate-200 group"
          >
            <BedDouble className="w-5 h-5 mr-2 text-indigo-600 group-hover:scale-110 transition-transform" /> Ward Management
          </button>
          <button
            onClick={() => navigate('/pharmacy')}
            className="bg-white hover:bg-slate-50 text-slate-700 px-4 py-2.5 rounded-xl transition-all shadow-sm hover:shadow-md flex items-center border border-slate-200 group"
          >
            <Pill className="w-5 h-5 mr-2 text-green-600 group-hover:scale-110 transition-transform" /> Pharmacy Center
          </button>
        </div>
      </motion.div>

      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 relative z-10">
        
        {/* Total Patients */}
        <div className="glass-card p-6 border-t-4 border-t-blue-500 rounded-2xl relative overflow-hidden group hover:border-t-blue-600">
          <div className="absolute -right-6 -top-6 w-32 h-32 bg-gradient-to-br from-blue-100 to-transparent rounded-full opacity-50 group-hover:scale-150 transition-transform duration-700 pointer-events-none"></div>
          <div className="flex justify-between items-start">
            <div>
              <div className="text-xs font-black text-blue-500 uppercase tracking-widest mb-1">Registered Patients</div>
              <div className="text-5xl font-black text-slate-800 tracking-tight">{stats?.totalPatients || 0}</div>
            </div>
            <div className="p-3 bg-blue-50 rounded-xl">
              <Users className="w-8 h-8 text-blue-600" />
            </div>
          </div>
          <div className="mt-4 text-sm text-slate-500 font-medium">Total registered in the system</div>
        </div>

        {/* Total Doctors */}
        <div className="glass-card p-6 border-t-4 border-t-emerald-500 rounded-2xl relative overflow-hidden group hover:border-t-emerald-600">
          <div className="absolute -right-6 -top-6 w-32 h-32 bg-gradient-to-br from-emerald-100 to-transparent rounded-full opacity-50 group-hover:scale-150 transition-transform duration-700 pointer-events-none"></div>
          <div className="flex justify-between items-start">
            <div>
              <div className="text-xs font-black text-emerald-500 uppercase tracking-widest mb-1">Active Doctors</div>
              <div className="text-5xl font-black text-slate-800 tracking-tight">{stats?.totalDoctors || 0}</div>
            </div>
            <div className="p-3 bg-emerald-50 rounded-xl">
              <UserPlus className="w-8 h-8 text-emerald-600" />
            </div>
          </div>
          <div className="mt-4 text-sm text-slate-500 font-medium">Specialists available on duty</div>
        </div>

        {/* Total Revenue */}
        <div className="glass-card p-6 border-t-4 border-t-purple-500 rounded-2xl relative overflow-hidden group hover:border-t-purple-600 bg-gradient-to-br hover:from-purple-50 hover:to-white transition-colors">
          <div className="absolute -right-6 -top-6 w-32 h-32 bg-gradient-to-br from-purple-100 to-transparent rounded-full opacity-50 group-hover:scale-150 transition-transform duration-700 pointer-events-none"></div>
          <div className="flex justify-between items-start">
            <div>
              <div className="text-xs font-black text-purple-500 uppercase tracking-widest mb-1">Total Revenue</div>
              <div className="text-5xl font-black text-purple-700 tracking-tight">${stats?.totalRevenue?.toLocaleString() || 0}</div>
            </div>
            <div className="p-3 bg-purple-50 rounded-xl">
              <DollarSign className="w-8 h-8 text-purple-600" />
            </div>
          </div>
          <div className="mt-4 text-sm text-slate-500 font-medium">Gross income generated to date</div>
        </div>

        {/* Total Appointments */}
        <div className="glass-card p-6 border-t-4 border-t-indigo-500 rounded-2xl relative overflow-hidden group hover:border-t-indigo-600">
          <div className="absolute -right-6 -top-6 w-32 h-32 bg-gradient-to-br from-indigo-100 to-transparent rounded-full opacity-50 group-hover:scale-150 transition-transform duration-700 pointer-events-none"></div>
          <div className="flex justify-between items-start">
            <div>
              <div className="text-xs font-black text-indigo-500 uppercase tracking-widest mb-1">Total Appointments</div>
              <div className="text-5xl font-black text-slate-800 tracking-tight">{stats?.totalAppointments || 0}</div>
            </div>
            <div className="p-3 bg-indigo-50 rounded-xl">
              <Calendar className="w-8 h-8 text-indigo-600" />
            </div>
          </div>
          <div className="mt-4 text-sm text-slate-500 font-medium">Scheduled & completed visits</div>
        </div>

        {/* Emergency Cases */}
        <div className="glass-card p-6 border-t-4 border-t-rose-500 rounded-2xl relative overflow-hidden group hover:border-t-rose-600 animate-glow">
          <div className="absolute -right-6 -top-6 w-32 h-32 bg-gradient-to-br from-rose-100 to-transparent rounded-full opacity-50 group-hover:scale-150 transition-transform duration-700 pointer-events-none"></div>
          <div className="flex justify-between items-start">
            <div>
              <div className="text-xs font-black text-rose-500 uppercase tracking-widest mb-1">Emergency Cases</div>
              <div className="flex items-center">
                <div className="text-5xl font-black text-rose-600 tracking-tight">{stats?.emergencyCases || 0}</div>
                {(stats?.emergencyCases > 0) && <span className="ml-3 text-xs font-bold px-2.5 py-1 bg-rose-600 text-white rounded-full animate-pulse uppercase tracking-wider shadow-sm shadow-rose-300">Critical</span>}
              </div>
            </div>
            <div className="p-3 bg-rose-50 rounded-xl">
              <ShieldAlert className="w-8 h-8 text-rose-600" />
            </div>
          </div>
          <div className="mt-4 text-sm text-rose-400 font-medium">Require immediate attention</div>
        </div>

        {/* Pending Bills */}
        <div className="glass-card p-6 border-t-4 border-t-orange-500 rounded-2xl relative overflow-hidden group hover:border-t-orange-600">
          <div className="absolute -right-6 -top-6 w-32 h-32 bg-gradient-to-br from-orange-100 to-transparent rounded-full opacity-50 group-hover:scale-150 transition-transform duration-700 pointer-events-none"></div>
          <div className="flex justify-between items-start">
            <div>
              <div className="text-xs font-black text-orange-500 uppercase tracking-widest mb-1">Pending Bills</div>
              <div className="text-5xl font-black text-slate-800 tracking-tight">{stats?.pendingBillsCount || 0}</div>
            </div>
            <div className="p-3 bg-orange-50 rounded-xl">
              <FileText className="w-8 h-8 text-orange-600" />
            </div>
          </div>
          <div className="mt-4 text-sm text-slate-500 font-medium">Unpaid invoices in the system</div>
        </div>

      </motion.div>
    </motion.div>
  );
};

export default AdminDashboard;
