const mongoose = require("mongoose");

const StudentSchema = new mongoose.Schema(
  {
    studentId: { type: String, required: true, trim: true, maxlength: 40 },
    fullName: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
    email: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },
    phone: { type: String, trim: true, maxlength: 30 },
    department: { type: String, trim: true, maxlength: 80 },
    year: { type: Number, min: 1, max: 8 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

StudentSchema.index({ studentId: 1 }, { unique: true });
StudentSchema.index({ email: 1 });

module.exports = mongoose.model("Student", StudentSchema);
