import mongoose, { Schema, Document, Model } from "mongoose";



const UserSchema = new Schema(
  {
    name : {type: String, required:true},
    googleId : {type: String, unique : true, sparse: true},
    email: { type: String, required: true, unique: true },
    password: {type: String, required:function() { return !this.googleId}},
    contactNumber: {type: String, default: "", unique : true},
    bio : {type: String, default: ""},
    avatar: {
    type: String, 
    default: "",
  },
    avatarPublicId: {
    type: String, 
    default: "",
  },
    role : {type : String, enum : ["user","admin"],default: "user"},
    status : 
    {
      type : String,
      default : "1",
      enum : ["0","1"]  //0- inactive , 1-active
    },
    isDeleted : {type: Boolean, default: false}
  },
  { timestamps: true }
);

UserSchema.index(
  {
    name : "text",
    email  : "text",
    role : "text"
  })

// Avoid recompiling model during hot reload in dev
const User = mongoose.models.User || mongoose.model("User", UserSchema);

export default User