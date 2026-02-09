import User from "../models/Users.js";
import Blogs from "../models/blogs.js"
import { clearCache } from "../../util/cache.handler.js";
import { de } from "zod/locales";



export const UserStatusController = async (req, res) => {
    const { id, action } = req.params

     if (!id) {
            return res.status(400).json({ 
                message: "User ID is required", 
                success: false 
            });
        }
    if(!action || !["delete", "restore"].includes(action)){
        return res.status(400).json({
            message : "Action must be either 'delete' or 'restore'",
            success : false
        })
    }
    let updatedData;
    let message;

    if (action ===  "restore"){
        updatedData = { isDeleted : false, status : "1"}
        message = "User restored successfully"
    } else {
        updatedData = { isDeleted :  true ,  status : "0"}
        message = "User deleted successfully"
    }

    const updatedUser = await User.findByIdAndUpdate(
        id,
        { $set : updatedData},
        { new : true }
    ).select("name isDeleted status")

    if (!updatedUser) {

        return res.status(404).json({ message: "User not found", success : false })
    }
    clearCache("users")
    return res.status(200).json({ message, data: updatedUser, success : true })
}





//delete data in bulk
export const UpdateUsersInBulk = async (req, res) => {

    const { ids } = req.body;
    const action = req.params.action;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({ message: "Please provide an array of user IDs to delete", success: false })
    }

    if (!action || !["delete", "restore"].includes(action)) {
        return res.status(400).json({
            message: "Invalid action. Use 'delete' or 'restore'",
            success: false
        })
    }

    let updatedData;
    let message;

    switch (action.toLowerCase()) {
        case "delete":
            updatedData = {
                isDeleted: true,
                status: "0"
            }
            message = "User(s) deleted successfully"
            break;
        case "restore":
            updatedData = {
                isDeleted: false,
                status: "1" 
            }
            message = "User restored successfully"
            break;
            default:
                return res.status(400).json({
                    message: "Invalid action. Use 'delete' or 'restore'",
                    success: false
                });
    }


    const result = await User.updateMany(
        { _id: { $in: ids } },
        { $set: updatedData },
        { new: true }
    ).select("-password");
    // console.log(result);
    if (result.modifiedCount === 0) {
        return res.status(404).json({ message: "No users found to delete" })
    }
    clearCache("users")
    return res.status(200).json({ message: `${result.modifiedCount} ${message}`, success: true })
}





//delete blogs in bulk
export const UpdateInBulkBlogs = async (req, res) => {

    const { ids } = req.body;
    const { action } = req.params;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({ message: "Please provide an array of blog IDs to delete", success: false })
    }

    if (!action || !["delete", "restore"].includes(action)) {
        return res.status(400).json({
            message: "Invalid action. Use 'delete' or 'restore'",
            success: false
        })
    }

    let updatedData;
    let message;
    
    //switch case for action
    switch (action.toLowerCase()) {
        case "delete":
            updatedData = {
                isDeleted: true,
            }
            message = "Blog(s) deleted successfully"
            break;
        case "restore":
            updatedData = {
                isDeleted: false
            }
            message = "Blog(s) restored successfully"
            break;
        default:
            return res.status(400).json({
                message: "Invalid action. Use 'delete' or 'restore'",
                success: false
            });
    }
    const result = await Blogs.updateMany(
        { _id: { $in: ids } },
        { $set: { ...updatedData } },
        { new: true }
    ).select("title category");
    // console.log(result);
    if (result.modifiedCount === 0) {
        return res.status(404).json({ message: "No blogs found to delete", success: false })
    }
    clearCache("blogs")
    return res.status(200).json({ message: `${result.modifiedCount} ${message}`, success: true })
}

