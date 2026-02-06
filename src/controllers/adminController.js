import User from "../models/Users.js";
import  Blogs from "../models/blogs.js"
import { clearCache } from "../../util/cache.handler.js";



export const DeleteUserController = async (req, res) => {
    const id = req.params.id


    const deletedUser = await User.findByIdAndUpdate(
        id,
        { $set: { isDeleted: true, status: "0" } },
        { new: true }
    ).select("-password");

    if (!deletedUser) {

        return res.status(404).json({ message: "User not found", success : false })

    }
    let cursor = "0";
    clearCache("users")
    
    return res.status(200).json({ message: 'User deleted successfully', data: deletedUser, success : true });

}


//delete data in bulk
export const deleteUsersInBulk = async (req, res) => {
    
    const {ids} = req.body;
    
    if (!ids || !Array.isArray(ids) || ids.length === 0){
        return res.status(400).json({ message: "Please provide an array of user IDs to delete", success : false })
    }

    
    const result = await User.updateMany(
        { _id: { $in: ids } },
        { $set: { isDeleted: true, status: "0" } },
        { new: true }
    ).select("-password");
    // console.log(result);
    if (result.modifiedCount === 0) {
        return res.status(404).json({ message: "No users found to delete" })
    }
    clearCache("users")
    return res.status(200).json({message: `${result.modifiedCount} user(s) deleted successfully`, success : true })
}





//delete blogs in bulk
export const deleteInBulkBlogs = async (req, res) => {
    
    const {ids} = req.body;
 
    if (!ids || !Array.isArray(ids) || ids.length === 0){
        return res.status(400).json({ message: "Please provide an array of blog IDs to delete" , success : false })
    }

    
    const result = await Blogs.updateMany(
        { _id: { $in: ids } },
        { $set: { isDeleted: true, status: "0" } },
        { new: true }
    ).select("title category");
    // console.log(result);
    if (result.modifiedCount === 0) {
        return res.status(404).json({ message: "No blogs found to delete", success : false })
    }
    clearCache("blogs")
    return res.status(200).json({message: `${result.modifiedCount} blog(s) deleted successfully`, success : true })
}