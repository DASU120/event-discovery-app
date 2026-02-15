import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import EventCard from '../../components/ui/EventCard';
import SearchFilters from '../../components/ui/SearchFilters';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { format } from 'date-fns';

const EventsPage = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    location: '',
    dateFrom: '',
    dateTo: ''
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    pages: 1
  });

  // Fetch events with debouncing
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchEvents();
    }, 300);

    return () => clearTimeout(timer);
  }, [filters, pagination.page]);

  const fetchEvents = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const params = new URLSearchParams();
      
      // Add filters
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });
      
      // Add pagination
      params.append('page', pagination.page);
      params.append('limit', pagination.limit);
      
      const { data } = await api.get(`/events?${params.toString()}`);
      
      setEvents(data.data.events);
      setPagination(prev => ({
        ...prev,
        total: data.data.pagination.total,
        pages: data.data.pagination.pages
      }));
    } catch (err) {
      setError('Failed to load events. Please try again later.');
      console.error('Fetch events error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
    setPagination(prev => ({ ...prev, page: 1 })); // Reset to first page on filter change
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.pages) {
      setPagination(prev => ({ ...prev, page: newPage }));
    }
  };

  // Category options
  const categories = useMemo(() => [
    'All', 'Music', 'Sports', 'Technology', 'Art', 'Food', 'Education', 'Networking', 'Other'
  ], []);

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Discover Amazing Events</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Find events that match your interests. Register today and join the community!
          </p>
        </div>

        <SearchFilters 
          filters={filters} 
          onFilterChange={handleFilterChange}
          categories={categories}
        />

        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-8 text-center">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mt-8">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-xl shadow-md overflow-hidden animate-pulse h-96" />
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl shadow-md">
            <div className="text-6xl mb-4">🔍</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">No events found</h2>
            <p className="text-gray-600 mb-4">Try adjusting your filters to find events</p>
            <button 
              onClick={() => setFilters({ search: '', category: '', location: '', dateFrom: '', dateTo: '' })}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mt-8">
              {events.map(event => (
                <Link 
                  key={event._id} 
                  to={`/events/${event._id}`}
                  className="block transform transition hover:scale-[1.02]"
                >
                  <EventCard event={event} />
                </Link>
              ))}
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="mt-12 flex justify-center">
                <nav aria-label="Pagination">
                  <ul className="flex items-center space-x-2">
                    <li>
                      <button
                        onClick={() => handlePageChange(pagination.page - 1)}
                        disabled={pagination.page === 1}
                        className={`px-4 py-2 rounded-lg ${
                          pagination.page === 1
                            ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                            : 'bg-white text-blue-600 hover:bg-blue-50'
                        }`}
                      >
                        Previous
                      </button>
                    </li>
                    
                    {[...Array(pagination.pages)].map((_, i) => {
                      const page = i + 1;
                      if (
                        page === 1 ||
                        page === pagination.pages ||
                        (page >= pagination.page - 1 && page <= pagination.page + 1)
                      ) {
                        return (
                          <li key={page}>
                            <button
                              onClick={() => handlePageChange(page)}
                              className={`px-4 py-2 rounded-lg ${
                                pagination.page === page
                                  ? 'bg-blue-600 text-white'
                                  : 'bg-white text-gray-700 hover:bg-gray-50'
                              }`}
                            >
                              {page}
                            </button>
                          </li>
                        );
                      }
                      
                      // Show ellipsis for skipped pages
                      if (page === pagination.page - 2 || page === pagination.page + 2) {
                        return (
                          <li key={`ellipsis-${page}`} className="px-2 text-gray-500">
                            ...
                          </li>
                        );
                      }
                      
                      return null;
                    })}
                    
                    <li>
                      <button
                        onClick={() => handlePageChange(pagination.page + 1)}
                        disabled={pagination.page === pagination.pages}
                        className={`px-4 py-2 rounded-lg ${
                          pagination.page === pagination.pages
                            ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                            : 'bg-white text-blue-600 hover:bg-blue-50'
                        }`}
                      >
                        Next
                      </button>
                    </li>
                  </ul>
                </nav>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default EventsPage;