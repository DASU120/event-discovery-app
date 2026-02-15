import React from 'react';
import { format } from 'date-fns';
import { useAuth } from '../../context/AuthContext';

const EventCard = ({ event }) => {
  const { user } = useAuth();
  const isSoldOut = event.availableSeats <= 0;
  const isRegistered = false; // Would check user's registrations in real app

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden h-full flex flex-col transition-shadow hover:shadow-lg">
      {/* Event image placeholder */}
      <div className="h-48 bg-gradient-to-r from-blue-500 to-indigo-600 flex items-center justify-center">
        <div className="text-white text-5xl">
          {event.category === 'Music' && '🎵'}
          {event.category === 'Sports' && '⚽'}
          {event.category === 'Technology' && '💻'}
          {event.category === 'Art' && '🎨'}
          {event.category === 'Food' && '🍕'}
          {event.category === 'Education' && '🎓'}
          {event.category === 'Networking' && '🤝'}
          {event.category === 'Other' && '✨'}
        </div>
      </div>
      
      <div className="p-6 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-3">
          <h3 className="text-xl font-bold text-gray-900 line-clamp-1">{event.name}</h3>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
            isSoldOut 
              ? 'bg-red-100 text-red-800' 
              : 'bg-green-100 text-green-800'
          }`}>
            {isSoldOut ? 'Sold Out' : `${event.availableSeats} left`}
          </span>
        </div>
        
        <p className="text-gray-600 mb-4 line-clamp-2">{event.description}</p>
        
        <div className="space-y-2 text-sm text-gray-700 mb-4 flex-grow">
          <div className="flex items-center">
            <span className="mr-2">📅</span>
            <span>{format(new Date(event.date), 'MMM dd, yyyy • h:mm a')}</span>
          </div>
          <div className="flex items-center">
            <span className="mr-2">📍</span>
            <span className="line-clamp-1">{event.location}</span>
          </div>
          <div className="flex items-center">
            <span className="mr-2">🎭</span>
            <span>{event.category}</span>
          </div>
          {event.organizer && (
            <div className="flex items-center mt-2 pt-2 border-t border-gray-100">
              <span className="mr-2">👤</span>
              <span className="text-gray-500">by {event.organizer.name}</span>
            </div>
          )}
        </div>
        
        <div className="mt-auto pt-4 border-t border-gray-100">
          {user ? (
            isSoldOut ? (
              <button 
                disabled
                className="w-full bg-gray-300 text-gray-500 py-2 px-4 rounded-lg cursor-not-allowed"
              >
                Event Full
              </button>
            ) : isRegistered ? (
              <button 
                disabled
                className="w-full bg-indigo-100 text-indigo-700 py-2 px-4 rounded-lg cursor-not-allowed"
              >
                Registered ✓
              </button>
            ) : (
              <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition">
                Register Now
              </button>
            )
          ) : (
            <button className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium py-2 px-4 rounded-lg transition">
              Login to Register
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default EventCard;