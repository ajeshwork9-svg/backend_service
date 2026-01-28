import mongoose, { Schema, Document, Model } from "mongoose";



const UserSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: {type: String, required:true}
  },
  { timestamps: true }
);

// Avoid recompiling model during hot reload in dev
const User = mongoose.models.User || mongoose.model("User", UserSchema);

export default User;
