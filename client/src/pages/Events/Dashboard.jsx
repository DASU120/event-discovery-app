import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { format, isPast } from 'date-fns';
import { TrashIcon } from '@heroicons/react/24/outline';

const Dashboard = () => {
  const { user, refreshUser } = useAuth();
  const [registrations, setRegistrations] = useState({ upcoming: [], past: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cancelingId, setCancelingId] = useState(null);

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const fetchRegistrations = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const { data } = await api.get('/registrations/my-events');
      setRegistrations(data.data);
    } catch (err) {
      setError('Failed to load your events. Please try again later.');
      console.error('Fetch registrations error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (registrationId, eventId) => {
    if (!window.confirm('Are you sure you want to cancel your registration? This action cannot be undone.')) {
      return;
    }
    
    setCancelingId(registrationId);
    
    try {
      await api.delete(`/registrations/${registrationId}`);
      
      // Refresh user data and registrations
      await refreshUser();
      fetchRegistrations();
      
      // Show success message (in production, use toast notification)
      alert('Registration canceled successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel registration. Please try again.');
      console.error('Cancel registration error:', err);
    } finally {
      setCancelingId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="xl" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">My Event Dashboard</h1>
          <p className="text-xl text-gray-600">Manage your event registrations</p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-8 text-center">
            {error}
          </div>
        )}

        {/* Upcoming Events */}
        <section className="mb-16">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Upcoming Events</h2>
            {registrations.upcoming.length > 0 && (
              <span className="bg-blue-100 text-blue-800 text-sm font-medium px-3 py-1 rounded-full">
                {registrations.upcoming.length} event{registrations.upcoming.length > 1 ? 's' : ''}
              </span>
            )}
          </div>
          
          {registrations.upcoming.length === 0 ? (
            <div className="bg-white rounded-xl shadow-md p-8 text-center">
              <div className="text-6xl mb-4">🎉</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No upcoming events</h3>
              <p className="text-gray-600 mb-4">Explore events and register to see them here</p>
              <a 
                href="/events" 
                className="inline-block px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                Discover Events
              </a>
            </div>
          ) : (
            <div className="space-y-4">
              {registrations.upcoming.map(reg => (
                <div 
                  key={reg._id} 
                  className="bg-white rounded-xl shadow-md p-6 flex flex-col md:flex-row md:items-center justify-between"
                >
                  <div className="mb-4 md:mb-0">
                    <h3 className="text-xl font-bold text-gray-900">{reg.event.name}</h3>
                    <div className="mt-2 space-y-1 text-gray-600">
                      <div className="flex items-center">
                        <span className="mr-2">📅</span>
                        <span>{format(new Date(reg.event.date), 'EEEE, MMMM dd, yyyy • h:mm a')}</span>
                      </div>
                      <div className="flex items-center">
                        <span className="mr-2">📍</span>
                        <span>{reg.event.location}</span>
                      </div>
                      <div className="flex items-center">
                        <span className="mr-2">🎭</span>
                        <span>{reg.event.category}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      onClick={() => handleCancel(reg._id, reg.event._id)}
                      disabled={cancelingId === reg._id}
                      className={`flex items-center justify-center px-4 py-2 rounded-lg font-medium transition ${
                        cancelingId === reg._id
                          ? 'bg-gray-300 text-gray-500 cursor-wait'
                          : 'bg-red-50 text-red-700 hover:bg-red-100'
                      }`}
                    >
                      {cancelingId === reg._id ? (
                        'Canceling...'
                      ) : (
                        <>
                          <TrashIcon className="w-4 h-4 mr-2" />
                          Cancel
                        </>
                      )}
                    </button>
                    <a
                      href={`/events/${reg.event._id}`}
                      className="flex items-center justify-center px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 font-medium transition"
                    >
                      View Details
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Past Events */}
        <section>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Past Events</h2>
            {registrations.past.length > 0 && (
              <span className="bg-gray-100 text-gray-800 text-sm font-medium px-3 py-1 rounded-full">
                {registrations.past.length} event{registrations.past.length > 1 ? 's' : ''}
              </span>
            )}
          </div>
          
          {registrations.past.length === 0 ? (
            <div className="bg-white rounded-xl shadow-md p-8 text-center">
              <div className="text-6xl mb-4">📜</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No past events</h3>
              <p className="text-gray-600">Your registered events will appear here after they occur</p>
            </div>
          ) : (
            <div className="space-y-4">
              {registrations.past.map(reg => (
                <div 
                  key={reg._id} 
                  className="bg-white rounded-xl shadow-md p-6"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">{reg.event.name}</h3>
                      <div className="mt-2 space-y-1 text-gray-600">
                        <div className="flex items-center">
                          <span className="mr-2">📅</span>
                          <span>{format(new Date(reg.event.date), 'EEEE, MMMM dd, yyyy • h:mm a')}</span>
                        </div>
                        <div className="flex items-center">
                          <span className="mr-2">📍</span>
                          <span>{reg.event.location}</span>
                        </div>
                        <div className="flex items-center">
                          <span className="mr-2">🎭</span>
                          <span>{reg.event.category}</span>
                        </div>
                      </div>
                    </div>
                    <a
                      href={`/events/${reg.event._id}`}
                      className="mt-4 md:mt-0 inline-block px-4 py-2 bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 font-medium transition"
                    >
                      View Details
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Dashboard;