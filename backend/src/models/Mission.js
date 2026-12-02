import mongoose from 'mongoose';

const requiredSkillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    minLevel: { type: Number, required: true, min: 1, max: 10, default: 6 },
  },
  { _id: false }
);

const timelineLogSchema = new mongoose.Schema(
  {
    message: { type: String, required: true, trim: true },
    author: { type: String, default: 'Commander' },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const heroContributionSchema = new mongoose.Schema(
  {
    heroId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hero',
      required: true,
    },
    codename: { type: String, required: true, trim: true },
    skillFocus: { type: String, default: 'Tactical Support', trim: true },
    weightShare: { type: Number, required: true, min: 0, max: 100, default: 100 },
    progress: { type: Number, required: true, min: 0, max: 100, default: 0 },
    lastUpdatedAt: { type: Date, default: null },
  },
  { _id: false }
);

const missionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Mission title is required'],
      trim: true,
    },
    codename: {
      type: String,
      required: [true, 'Mission codename is required'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    category: {
      type: String,
      enum: ['fire', 'flood', 'attack', 'medical', 'tech', 'other'],
      default: 'other',
    },
    threatLevel: {
      type: String,
      enum: ['low', 'moderate', 'high', 'omega'],
      default: 'moderate',
    },
    priority: {
      type: String,
      enum: ['routine', 'urgent', 'critical'],
      default: 'routine',
    },
    status: {
      type: String,
      enum: ['planned', 'active', 'completed', 'aborted', 'failed'],
      default: 'planned',
    },
    progress: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    startTime: {
      type: Date,
      default: Date.now,
    },
    endTime: {
      type: Date,
      required: [true, 'Mission end / deadline is required'],
    },
    originalEndTime: {
      type: Date,
      default: null,
    },
    isLateRecovery: {
      type: Boolean,
      default: false,
    },
    location: {
      type: String,
      default: 'Manhattan, New York City',
      trim: true,
    },
    requiredSkills: [requiredSkillSchema],
    minPowerLevel: {
      type: Number,
      default: 70,
      min: 1,
      max: 100,
    },
    requiredTeamSize: {
      type: Number,
      default: 1,
      min: 1,
      max: 4,
    },
    assignedHeroes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Hero',
      },
    ],
    heroContributions: [heroContributionSchema],
    timelineLogs: [timelineLogSchema],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

export const Mission = mongoose.model('Mission', missionSchema);
