import mongoose from 'mongoose';

const skillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    level: { type: Number, required: true, min: 1, max: 10, default: 5 },
  },
  { _id: false }
);

const unavailabilityWindowSchema = new mongoose.Schema(
  {
    startTime: { type: Date, required: true },
    endTime: { type: Date, required: true },
    reason: { type: String, default: 'Medical recovery / off-world leave' },
  },
  { _id: true }
);

const heroSchema = new mongoose.Schema(
  {
    codename: {
      type: String,
      required: [true, 'Hero codename is required'],
      unique: true,
      trim: true,
    },
    realName: {
      type: String,
      required: [true, 'Real name is required'],
      trim: true,
    },
    divisionRole: {
      type: String,
      default: 'Tactical Operative',
      trim: true,
    },
    powerLevel: {
      type: Number,
      required: true,
      min: [1, 'Power level must be at least 1'],
      max: [100, 'Power level cannot exceed 100'],
      default: 75,
    },
    skills: [skillSchema],
    availabilityStatus: {
      type: String,
      enum: ['available', 'on_mission', 'resting', 'unavailable'],
      default: 'available',
    },
    unavailabilityWindows: [unavailabilityWindowSchema],
    maxConcurrentMissions: {
      type: Number,
      default: 1,
      min: 1,
    },
    missionsCompleted: {
      type: Number,
      default: 0,
    },
    missionsFailed: {
      type: Number,
      default: 0,
    },
    rating: {
      type: Number,
      min: [10, 'Rating cannot drop below 10'],
      max: [100, 'Rating cannot exceed 100'],
      default: 95,
    },
    bio: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

export const Hero = mongoose.model('Hero', heroSchema);
