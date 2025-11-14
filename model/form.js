import mongoose from "mongoose";

const FormSubmissionSchema = new mongoose.Schema({
  Name: { type: String, required: true, trim: true },
  Email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  },
  Location: { type: String, required: true, trim: true },
  EarlyAccess: { type: Boolean, default: false },
  FirstInvites: { type: Boolean, default: false },
  Updates: { type: Boolean, default: false },
  Policy: { type: Boolean, default: false },
  Timestamp: { type: Date, default: Date.now },
});

export default mongoose.model("FormSubmission", FormSubmissionSchema);
