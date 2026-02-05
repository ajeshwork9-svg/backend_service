import mongoose from "mongoose";

const postSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    category: {
    type: String,
    required: true,
    lowercase: true,
    enum: ["tech", "lifestyle", "education", "business", "philosophy"]
},
    title: {
      type: String,
      required: true,
      trim: true,
    },
    content: {
      type: String,
      required: true,
      trim: true,
    },
    isDeleted : {
      type : Boolean,
      default : false
    }
    
  },
  {
    timestamps: true,
  }
);

postSchema.index(
  {
    title : "text",
    content  : "text",
    category : "text"
  })

export default mongoose.model("Blogs", postSchema);
