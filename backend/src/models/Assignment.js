import mongoose from 'mongoose';

const assignmentSchema = new mongoose.Schema(
  {
    heroId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hero',
      required: true,
    },
    missionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Mission',
      required: true,
    },
    roleInMission: {
      type: String,
      default: 'Field Specialist',
      trim: true,
    },
    status: {
      type: String,
      enum: ['active', 'released', 'completed', 'failed'],
      default: 'active',
    },
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    assignedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Fast compound lookup for active hero missions
assignmentSchema.index({ heroId: 1, status: 1 });
assignmentSchema.index({ missionId: 1, status: 1 });

export const Assignment = mongoose.model('Assignment', assignmentSchema);
