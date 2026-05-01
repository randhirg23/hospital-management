import React, { useState, useEffect } from 'react';
import { appointmentsAPI } from '../services/api';

const LiveQueueBanner = ({ appointmentId }) => {
  const [status, setStatus] = useState(null);

  useEffect(() => {
    fetchStatus();
    // Poll every 30 seconds for live updates
    const interval = setInterval(fetchStatus, 30000);
    return () => clearInterval(interval);
  }, [appointmentId]);

  const fetchStatus = async () => {
    try {
      const res = await appointmentsAPI.getQueueStatus(appointmentId);
      setStatus(res.data);
    } catch (err) {
      console.error('Error fetching queue status', err);
    }
  };

  if (!status) return null;

  if (status.currentStatus === 'completed' || status.currentStatus === 'cancelled') {
    return null; // hide if not active
  }

  return (
    <div className="bg-indigo-600 rounded-lg shadow-lg p-4 text-white mb-6 animate-pulse">
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <div className="bg-white text-indigo-800 rounded-full h-12 w-12 flex items-center justify-center font-bold text-xl">
            {status.patientsAhead}
          </div>
          <div>
            <h4 className="text-lg font-bold">Live Queue Status</h4>
            <p className="text-sm text-indigo-200">Patients currently ahead of you</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-sm text-indigo-200 uppercase tracking-widest font-semibold">{status.yourPriority} Priority</p>
          <p className="text-2xl font-bold">~{status.waitTime} mins</p>
          <p className="text-xs text-indigo-200">Estimated wait time</p>
        </div>
      </div>
    </div>
  );
};

export default LiveQueueBanner;
