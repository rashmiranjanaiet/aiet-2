import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  prize: { type: String },
  deadline: { type: Date },
  organizer: { type: String },
  image_url: { type: String },
}, { timestamps: true });

export const Event = mongoose.model('Event', eventSchema);
