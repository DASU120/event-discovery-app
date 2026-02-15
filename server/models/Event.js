import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Event name is required'],
    trim: true,
    maxlength: [100, 'Event name cannot exceed 100 characters']
  },
  organizer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  location: {
    type: String,
    required: [true, 'Location is required'],
    trim: true
  },
  date: {
    type: Date,
    required: [true, 'Event date is required'],
    validate: {
      validator: function(value) {
        return value > Date.now() - 86400000; // Allow events from yesterday onward
      },
      message: 'Event date cannot be more than 1 day in the past'
    }
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    minlength: [20, 'Description must be at least 20 characters'],
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  capacity: {
    type: Number,
    required: [true, 'Capacity is required'],
    min: [1, 'Capacity must be at least 1'],
    max: [10000, 'Capacity cannot exceed 10,000']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: {
      values: ['Music', 'Sports', 'Technology', 'Art', 'Food', 'Education', 'Networking', 'Other'],
      message: '{VALUE} is not a valid category'
    }
  },
  imageUrl: {
    type: String,
    validate: {
      validator: function(value) {
        return !value || validator.isURL(value);
      },
      message: 'Image URL must be valid'
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for available seats (calculated dynamically)
eventSchema.virtual('availableSeats').get(function() {
  return this.capacity - (this.registrationCount || 0);
});

// Indexes for query optimization
eventSchema.index({ name: 'text', location: 'text', category: 1 });
eventSchema.index({ date: -1 });

export default mongoose.model('Event', eventSchema);