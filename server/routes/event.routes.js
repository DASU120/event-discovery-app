import express from 'express';
import Event from '../models/Event.js';
import Registration from '../models/Registration.js';
import { protect } from '../middleware/auth.js';
import { StatusCodes } from 'http-status-codes';

const router = express.Router();

// @route   GET /api/events
// @desc    Get all events with search and filters
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { search, category, location, dateFrom, dateTo, page = 1, limit = 12 } = req.query;
    
    // Build query object
    const query = {};
    
    // Text search
    if (search) {
      query.$text = { $search: search };
    }
    
    // Category filter
    if (category && ['Music', 'Sports', 'Technology', 'Art', 'Food', 'Education', 'Networking', 'Other'].includes(category)) {
      query.category = category;
    }
    
    // Location filter (case-insensitive partial match)
    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }
    
    // Date range filter
    if (dateFrom || dateTo) {
      query.date = {};
      if (dateFrom) query.date.$gte = new Date(dateFrom);
      if (dateTo) query.date.$lte = new Date(dateTo);
    }
    
    // Pagination
    const skip = (page - 1) * limit;
    const totalEvents = await Event.countDocuments(query);
    
    // Get events with population and registration count
    const events = await Event.find(query)
      .populate('organizer', 'name email')
      .sort({ date: 1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();
    
    // Add registration counts and available seats
    const eventsWithSeats = await Promise.all(
      events.map(async (event) => {
        const registrationCount = await Registration.getEventRegistrationCount(event._id);
        return {
          ...event,
          registrationCount,
          availableSeats: event.capacity - registrationCount
        };
      })
    );
    
    res.json({
      success: true,
      data: {
        events: eventsWithSeats,
        pagination: {
          total: totalEvents,
          page: parseInt(page),
          pages: Math.ceil(totalEvents / limit),
          limit: parseInt(limit)
        }
      }
    });
  } catch (error) {
    console.error('Get events error:', error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Error fetching events'
    });
  }
});

// @route   GET /api/events/:id
// @desc    Get single event details
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate('organizer', 'name');
    
    if (!event) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'Event not found'
      });
    }
    
    // Get registration count
    const registrationCount = await Registration.getEventRegistrationCount(event._id);
    
    res.json({
      success: true,
      data: {
        ...event.toObject(),
        registrationCount,
        availableSeats: event.capacity - registrationCount
      }
    });
  } catch (error) {
    console.error('Get event error:', error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Error fetching event details'
    });
  }
});

// @route   POST /api/events
// @desc    Create new event
// @access  Private (Organizers/Admins)
router.post('/', protect, async (req, res) => {
  try {
    const { name, location, date, description, capacity, category, imageUrl } = req.body;
    
    // Basic validation
    if (!name || !location || !date || !description || !capacity || !category) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }
    
    // Create event
    const event = await Event.create({
      name,
      organizer: req.user.id,
      location,
      date,
      description,
      capacity,
      category,
      imageUrl
    });
    
    res.status(StatusCodes.CREATED).json({
      success: true,
      data: event
    });
  } catch (error) {
    console.error('Create event error:', error);
    if (error.name === 'ValidationError') {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: Object.values(error.errors).map(err => err.message).join(', ')
      });
    }
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Error creating event'
    });
  }
});

export default router;