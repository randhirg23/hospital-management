import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const TelemedicineRoom = () => {
  const { id } = useParams(); // Appointment ID acts as room ID
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');

  // Mocking participant join
  useEffect(() => {
    const timer = setTimeout(() => {
      setMessages([{ sender: 'System', text: 'Connecting securely to the telemedicine portal...' }]);
      setTimeout(() => {
        setMessages(prev => [...prev, { sender: 'System', text: `${user.role === 'doctor' ? 'Patient' : 'Dr.'} has joined the room.` }]);
      }, 2000);
    }, 1000);
    return () => clearTimeout(timer);
  }, [user.role, id]);

  const toggleMic = () => setIsMicMuted(!isMicMuted);
  const toggleVideo = () => setIsVideoOff(!isVideoOff);
  const hangUp = () => navigate(-1); // Return to previous dashboard

  const handleSendChat = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    setMessages(prev => [...prev, { sender: 'You', text: chatInput }]);
    setChatInput('');
  };

  return (
    <div className="h-screen bg-gray-900 flex flex-col font-sans">
      {/* Header */}
      <div className="bg-gray-800 text-white px-6 py-4 flex justify-between items-center shadow-md">
        <div className="flex items-center space-x-3">
          <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
          <h1 className="text-xl font-semibold tracking-wide">Live Consultation Room</h1>
          <span className="text-gray-400 text-sm">ID: {id.slice(-6).toUpperCase()}</span>
        </div>
        <div className="text-gray-300">
          <span className="bg-gray-700 px-3 py-1 rounded-full text-sm">End-to-End Encrypted</span>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Video Grid Area */}
        <div className="flex-1 p-4 flex flex-col justify-center items-center relative">
          {/* Main Remote Video (Mocked) */}
          <div className="w-full h-full max-w-5xl rounded-2xl overflow-hidden bg-gray-800 relative shadow-2xl border border-gray-700 flex items-center justify-center">
            <div className="absolute inset-0 bg-gradient-to-t from-gray-900 to-transparent opacity-60"></div>
            <div className="text-center z-10">
              <div className="w-24 h-24 bg-gray-700 rounded-full border-4 border-gray-600 flex items-center justify-center mx-auto mb-4 overflow-hidden">
                 <svg className="w-12 h-12 text-gray-500" fill="currentColor" viewBox="0 0 24 24">
                   <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                 </svg>
              </div>
              <p className="text-white text-xl font-medium">{user.role === 'doctor' ? 'Patient Feed' : 'Doctor Feed'}</p>
              <p className="text-gray-400 text-sm mt-1 animate-pulse">Connected</p>
            </div>
            
            {/* Self View (Picture in Picture) */}
            <div className={`absolute bottom-6 right-6 w-48 h-36 bg-black rounded-lg shadow-xl border-2 overflow-hidden ${isVideoOff ? 'border-red-500 flex items-center justify-center' : 'border-gray-500'}`}>
               {isVideoOff ? (
                 <span className="text-gray-500 text-sm text-center">Camera Off</span>
               ) : (
                 <img src="https://source.unsplash.com/random/400x300/?portrait,person" alt="Self" className="w-full h-full object-cover filter blur-[2px] opacity-70" />
               )}
            </div>
          </div>

          {/* Controls */}
          <div className="absolute bottom-10 flex space-x-6">
            <button 
              onClick={toggleMic} 
              className={`p-4 rounded-full shadow-lg flex items-center justify-center transition-all ${isMicMuted ? 'bg-red-500 text-white hover:bg-red-600' : 'bg-gray-700 text-white hover:bg-gray-600'}`}
              title={isMicMuted ? "Unmute" : "Mute"}
            >
              {isMicMuted ? (
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M19 11h-1.7c0 .74-.16 1.43-.43 2.05l1.23 1.23c.56-.98.9-2.09.9-3.28zm-4.02.17c0-.06.02-.11.02-.17V5c0-1.66-1.34-3-3-3S9 3.34 9 5v.18l5.98 5.99zM4.27 3L3 4.27l6 6V11c0 1.66 1.33 3 2.99 3 .22 0 .44-.03.65-.08l1.66 1.66c-.71.33-1.5.52-2.31.52-2.76 0-5.3-2.1-5.3-5.1H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c.91-.13 1.77-.45 2.54-.9L19.73 21 21 19.73 4.27 3z"/></svg>
              ) : (
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z"/></svg>
              )}
            </button>
            <button 
              onClick={toggleVideo} 
              className={`p-4 rounded-full shadow-lg flex items-center justify-center transition-all ${isVideoOff ? 'bg-red-500 text-white hover:bg-red-600' : 'bg-gray-700 text-white hover:bg-gray-600'}`}
              title={isVideoOff ? "Turn on camera" : "Turn off camera"}
            >
              {isVideoOff ? (
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M21 6.5l-4 4V7c0-.55-.45-1-1-1H9.82L21 17.18V6.5zM3.27 2L2 3.27 4.73 6H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.21 0 .39-.08.54-.18L19.73 21 21 19.73 3.27 2z"/></svg>
              ) : (
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/></svg>
              )}
            </button>
            <button 
              onClick={hangUp} 
              className="p-4 rounded-full bg-red-600 text-white shadow-lg hover:bg-red-700 transition-all flex items-center justify-center transform hover:scale-105"
              title="Leave Call"
            >
              <svg className="w-8 h-8 transform rotate-135" fill="currentColor" viewBox="0 0 24 24"><path d="M21 15.46l-5.27-.61-2.52 2.52c-2.83-1.44-5.15-3.75-6.59-6.59l2.53-2.53L8.54 3H3.03C2.45 13.18 10.82 21.55 21 20.97v-5.51z"/></svg>
            </button>
          </div>
        </div>

        {/* Side Panel: Chat/Notes */}
        <div className="w-96 bg-gray-800 border-l border-gray-700 flex flex-col">
          <div className="p-4 bg-gray-900 border-b border-gray-700">
            <h2 className="text-white font-medium">In-Call Chat</h2>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex flex-col ${msg.sender === 'You' ? 'items-end' : msg.sender === 'System' ? 'items-center' : 'items-start'}`}>
                <div className={`
                  max-w-[80%] rounded-lg px-3 py-2 text-sm
                  ${msg.sender === 'You' ? 'bg-indigo-600 text-white' : msg.sender === 'System' ? 'bg-gray-700 text-gray-300 text-xs text-center italic' : 'bg-gray-600 text-white'}
                `}>
                  {msg.sender !== 'You' && msg.sender !== 'System' && <span className="block text-xs font-bold text-gray-300 mb-1">{msg.sender}</span>}
                  {msg.text}
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleSendChat} className="p-4 bg-gray-900 border-t border-gray-700 flex">
            <input 
              type="text" 
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Send message to everyone..." 
              className="flex-1 bg-gray-700 text-white border-0 rounded-l p-2 text-sm focus:ring-0 focus:outline-none"
            />
            <button type="submit" className="bg-indigo-600 text-white px-4 rounded-r font-medium hover:bg-indigo-700">Send</button>
          </form>
        </div>

      </div>
    </div>
  );
};

export default TelemedicineRoom;
