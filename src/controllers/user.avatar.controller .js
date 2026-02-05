import User from "../models/Users.js";
import { clearCache } from "../../util/cache.handler.js";
import cloudinary from "cloudinary";

//Avatar controllers
export const updateAvatarController = async (req, res) => {
  const userId = req.user.id;

  if (!req.file) {
    return res.status(400).json({ message: "Avatar is required!" });
  }

  // 1. Fetch existing user
  const user = await User.findById(userId).select("avatarPublicId");
  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found"
    });
  }

  // 2. Save old public id
  const oldAvatarPublicId = user.avatarPublicId;

  // 3. Upload already done by multer / cloudinary middleware
  const newAvatar = req.file.path;
  const newAvatarPublicId = req.file.filename;

  // 4. Update DB
  const updatedUser = await User.findByIdAndUpdate(
    userId,
    {
      avatar: newAvatar,
      avatarPublicId: newAvatarPublicId
    },
    { new: true, runValidators: true }
  ).select("-password");

  // 5. Delete old avatar (after DB update)
  if (oldAvatarPublicId) {
    try {
      await cloudinary.v2.uploader.destroy(oldAvatarPublicId);
    } catch (err) {
      // log only — do NOT fail the request
      console.error("Failed to delete old avatar:", err.message);
    }
  }

  clearCache(`users`);

  return res.status(200).json({
    success: true,
    message: "Avatar updated successfully",
    data: updatedUser
  });
};


//delete avatar controller 

export const deleteAvatarController = async (req, res) => {
    //take img id from params 
    // const avatarPublicId = req.params.id;
    const id = req.user.id;
    //check if user exists 
    // 1. Validate ID
    //   if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    //     return res.status(400).json({
    //       success: false,
    //       message: "Invalid user id"
    //     });
    //   }
    const user = await User.findById(id);
    if (!user) {
        return res.status(404).json({
            success: false,
            message: "User not found"
        });
    }
    //if exits and user has an avatar
    if (!user.avatarPublicId) {
        return res.status(400).json({
            success: false,
            message: "User does not have an avatar to delete"
        });
    }
    //delete from cloudinary
    if (user.avatarPublicId) {
        try {
            await cloudinary.v2.uploader.destroy(user.avatarPublicId);
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: "Failed to delete avatar from cloudinary",
                error: error.message
            });
        }
        //if didnt send the user success false
        //return the id of deleted image 
    }
    const deletedUser = await User.findByIdAndUpdate(
        id,
        {                //set avatar fields to null
            avatar: "",
            avatarPublicId: ""
        },
        { new: true, runValidators: true }
    ).select("id ,avatar, avatarPublicId");
    clearCache("users");
    return res.status(200).json({
        success: true,
        message: "Avatar deleted successfully",
        data: deletedUser
    })
}