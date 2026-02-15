import express from 'express';
import Event from '../models/Event.js';
import Registration from '../models/Registration.js';
import { protect } from '../middleware/auth.js';
import { StatusCodes } from 'http-status-codes';

const router = express.Router();

// @route   POST /api/registrations
// @desc    Register user for an event
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { eventId } = req.body;
    
    if (!eventId) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'Event ID is required'
      });
    }
    
    // Check if event exists
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'Event not found'
      });
    }
    
    // Check if user is already registered
    const existingRegistration = await Registration.isUserRegistered(req.user.id, eventId);
    if (existingRegistration) {
      return res.status(StatusCodes.CONFLICT).json({
        success: false,
        message: 'You are already registered for this event'
      });
    }
    
    // Check capacity (critical: do this right before creating registration)
    const registrationCount = await Registration.getEventRegistrationCount(eventId);
    if (registrationCount >= event.capacity) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'Event is full. Registration closed.'
      });
    }
    
    // Create registration
    const registration = await Registration.create({
      user: req.user.id,
      event: eventId
    });
    
    // Get updated registration count
    const updatedCount = await Registration.getEventRegistrationCount(eventId);
    
    res.status(StatusCodes.CREATED).json({
      success: true,
      message: 'Registration successful!',
      data: {
        registration,
        availableSeats: event.capacity - updatedCount
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    
    // Handle duplicate key error (race condition protection)
    if (error.code === 11000) {
      return res.status(StatusCodes.CONFLICT).json({
        success: false,
        message: 'You are already registered for this event'
      });
    }
    
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Error processing registration'
    });
  }
});

// @route   GET /api/registrations/my-events
// @desc    Get user's registered events (for dashboard)
// @access  Private
router.get('/my-events', protect, async (req, res) => {
  try {
    const registrations = await Registration.find({ user: req.user.id })
      .populate({
        path: 'event',
        populate: { path: 'organizer', select: 'name' },
        options: { lean: true }
      })
      .sort({ 'event.date': -1 })
      .lean();
    
    // Separate into upcoming and past events
    const now = new Date();
    const upcoming = [];
    const past = [];
    
    registrations.forEach(reg => {
      if (reg.event.date > now) {
        upcoming.push(reg);
      } else {
        past.push(reg);
      }
    });
    
    res.json({
      success: true,
      data: {
        upcoming,
        past
      }
    });
  } catch (error) {
    console.error('Get registrations error:', error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Error fetching your registrations'
    });
  }
});

// @route   DELETE /api/registrations/:id
// @desc    Cancel registration
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const registration = await Registration.findById(req.params.id);
    
    if (!registration) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'Registration not found'
      });
    }
    
    // Verify ownership
    if (registration.user.toString() !== req.user.id) {
      return res.status(StatusCodes.FORBIDDEN).json({
        success: false,
        message: 'Not authorized to cancel this registration'
      });
    }
    
    // Delete registration
    await registration.deleteOne();
    
    // Get updated registration count
    const updatedCount = await Registration.getEventRegistrationCount(registration.event);
    const event = await Event.findById(registration.event);
    
    res.json({
      success: true,
      message: 'Registration canceled successfully',
      data: {
        availableSeats: event.capacity - updatedCount
      }
    });
  } catch (error) {
    console.error('Cancel registration error:', error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Error canceling registration'
    });
  }
});

export default router;