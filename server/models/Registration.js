import mongoose from 'mongoose';

const registrationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  event: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true
  },
  registeredAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Compound unique index to prevent duplicate registrations
registrationSchema.index({ user: 1, event: 1 }, { unique: true });

// Static method to check registration status
registrationSchema.statics.isUserRegistered = function(userId, eventId) {
  return this.findOne({ user: userId, event: eventId }).lean();
};

// Static method to get registration count for an event
registrationSchema.statics.getEventRegistrationCount = function(eventId) {
  return this.countDocuments({ event: eventId });
};

export default mongoose.model('Registration', registrationSchema);