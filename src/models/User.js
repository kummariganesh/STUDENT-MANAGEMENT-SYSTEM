const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    // Ikkada unique: true undi kabatti, idhi automatic ga index create chestundi
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 }, 
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["admin", "staff"], default: "staff" },
  },
  { timestamps: true }
);

// DHEENNI REMOVE CHEYI MAWA (Line 13)
// UserSchema.index({ email: 1 }, { unique: true }); 

module.exports = mongoose.model("User", UserSchema);