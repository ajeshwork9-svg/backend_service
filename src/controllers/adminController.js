import User from "../models/Users.js";
import redisClient from "../../config/redis.client.js";

export const DeleteUserController = async (req, res) => {
    const id = req.params.id


    const deletedUser = await User.findByIdAndUpdate(
        id,
        { $set: { isDeleted: true, status: "0" } },
        { new: true }
    ).select("-password");

    if (!deletedUser) {

        return res.status(404).json({ message: "User not found" })

    }
    let cursor = "0";
    do {
        const reply = await redisClient.scan(cursor, {
            MATCH: "users:*",
            COUNT: 100
        });
        cursor = reply.cursor;
        if (reply.keys.length) {
            await redisClient.del(...reply.keys)
        }
    } while (cursor !== "0");
    
    return res.status(200).json({ message: 'User deleted successfully', data: deletedUser });

}

