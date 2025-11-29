import { Admin } from "./admin.model.js";
import { Society } from "./society.model.js";

const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
    eventName: {
        type: String,
        required: [true, 'Event name is required'],
        trim: true,
        maxlength: [100, 'Event name cannot exceed 100 characters']
    },
    eventDate: {
        type: Date,
        required: [true, 'Event date is required'],
        validate: {
            validator: function(value) {
                return value > new Date();
            },
            message: 'Event date must be in the future'
        }
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Admin',
        required: [true, 'Admin creator is required']
    },
    societyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Society',
        required: [true, 'Society is required']
    },
    duration: {
        value: {
            type: Number,
            required: [true, 'Duration value is required'],
            min: [0.5, 'Duration must be at least 0.5 hours']
        },
        unit: {
            type: String,
            enum: ['hours', 'days', 'minutes'],
            default: 'hours'
        }
    },
    description: {
        type: String,
        maxlength: [500, 'Description cannot exceed 500 characters']
    },
    venue: {
        type: String,
        required: [true, 'Venue is required'],
        trim: true
    },
    category: {
        type: String,
        enum: ['sports', 'cultural', 'technical', 'workshop', 'seminar', 'social', 'other'],
        default: 'other'
    },
    maxParticipants: {
        type: Number,
        min: [1, 'Maximum participants must be at least 1']
    },
    registrationDeadline: {
        type: Date,
        validate: {
            validator: function(value) {
                return value < this.eventDate;
            },
            message: 'Registration deadline must be before event date'
        }
    },
    status: {
        type: String,
        enum: ['upcoming', 'ongoing', 'completed', 'cancelled'],
        default: 'upcoming'
    },
    image: {
        type: String, // URL for event image
        default: null
    },
  
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true // Adds createdAt and updatedAt automatically
});

// Index for better query performance
eventSchema.index({ societyId: 1, eventDate: 1 });
eventSchema.index({ createdBy: 1 });
eventSchema.index({ status: 1 });

// Virtual for event end date
eventSchema.virtual('endDate').get(function() {
    const durationInMs = this.duration.unit === 'hours' ? this.duration.value * 60 * 60 * 1000 :
                        this.duration.unit === 'days' ? this.duration.value * 24 * 60 * 60 * 1000 :
                        this.duration.value * 60 * 1000;
    
    return new Date(this.eventDate.getTime() + durationInMs);
});

// Method to check if event is full (if maxParticipants is set)
eventSchema.methods.isFull = function(currentParticipants) {
    if (!this.maxParticipants) return false;
    return currentParticipants >= this.maxParticipants;
};

// Static method to get upcoming events
eventSchema.statics.getUpcomingEvents = function() {
    return this.find({ 
        eventDate: { $gte: new Date() },
        status: 'upcoming',
        isActive: true 
    }).populate('societyId createdBy');
};

// Middleware to update status based on event date
eventSchema.pre('save', function(next) {
    const now = new Date();
    if (this.eventDate <= now && this.status === 'upcoming') {
        this.status = 'ongoing';
    }
    next();
});

export const Event = mongoose.model('Event', eventSchema);
 
