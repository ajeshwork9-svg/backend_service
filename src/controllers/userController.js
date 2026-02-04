import User from "../models/Users.js"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"
import redisClient from "../../config/redis.client.js"
import { clearCache } from "../../util/cache.handler.js";




//get all user
export const getUser = async (req, res) => {


    let { search, filter, page = 1, limit = 10 } = req.query;
    page = Math.max(1, parseInt(page) || 1);
    limit = Math.max(1, parseInt(limit) || 10);
    const skip = (page - 1) * limit;


    // const cacheKey = `users:search=${search || "all"}:filter=${filter || "all"}:page=${page}:limit=${limit}`;

    // const cacheddata = await redisClient.get(cacheKey);
    // if(cacheddata){
    //     console.log("Data Existes :-> ",cacheddata )
    //     return res.status(200).json({
    //         source: "cache",
    //         ...JSON.parse(cacheddata)
    //     })
    // }
    console.log("Data doesnt existes")
    let query = { isDeleted: {$ne : true} };
    let totalUsers;

    if (search && search.trim()) {
        const searchTerm = search.trim();
        const escapedSearchTerm = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

        query = {
            $or: [
                { name: { $regex: `^${escapedSearchTerm}`, $options: 'i' } },
                { email: { $regex: `^${escapedSearchTerm}`, $options: 'i' } },
                { role: { $regex: `^${escapedSearchTerm}`, $options: 'i' } },
            ]
        };
    }

    if (filter && filter.trim()) {
        query.role = filter.trim()
    }

    const [users, countResult] = await Promise.all([
        User.find(query)
            .select("-password")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean(),
        User.countDocuments(query)
    ]);






    const responseData = {
        pagination: {
            countResult,
            currentPage: page,
            totalPages: Math.ceil(countResult / limit),
            limit: limit,
            hasNextPage: skip + users.length < countResult,
            hasPrevPage: page > 1
        },
        success: true,
        message: search && search.trim()
            ? `Found ${countResult} user(s) starting with "${search.trim()}"`
            : `Showing ${users.length} of ${countResult} users`,
        data: users
    };

    await redisClient.setEx(
        res.locals.cachekey,
        120,
        JSON.stringify(responseData)
    )
    return res.status(200).json({
        source: "db",
        ...responseData
    })
}

//get user by id  
export const getOneUser = async (req, res) => {

    const { id } = req.params;
    const validUser = await User.findById(id).select('-password');
    if (!validUser) {
        return res.status(404).json({ message: "No user found with this ID" })
    }
    console.log(typeof validUser);

    return res.status(200).json({
        message: 'Success',
        success: true,
        user: validUser,

    });

};

//user Profile
export const getMyProfile = async (req, res) => {

    const id = req.user.id;
    // console.log("hello im runnig")
    const validUser = await User.findById(id).select('-password');
    if (!validUser) {
        return res.status(404).json({ message: "User Dont Found !" })
    }
    console.log(typeof validUser);

    return res.status(200).json({
        message: 'User found',
        user: validUser,
        success: true

    });

};

// //test user : {
//     
//     "email":"ajesh@gmail.com",
//     "password"  : "tester"

// }

//create user  (http://localhost:5000/api/users/register)
export const RegoisterUserController = async (req, res) => {

    const { name, email, password,contactNumber, role, status } = req.body;
    if (!email || !password) {
        return res.status(404).json({ message: "Name,Email & Password are required !" })
    }
    const existingUser = await User.findOne({ email })
    if (existingUser) {
        return res.status(409).json({ message: "Alredy a user exists" })
    }
    const saltround = 10;
    const hasshedpswrd = await bcrypt.hash(password, saltround)

    let avatar = ""
    let avatarPublicId = "";

    if (req.file) {
        avatar = req.file.path;
        avatarPublicId = req.file.filename
    }
    if (!avatar && !avatarPublicId) 
    {
        return res.status(400).json({ message: "Avatar is required !" })    
    }
    

    const newUser = await User.create({
        name,
        email,
        password: hasshedpswrd,
        contactNumber,
        role,
        status,
        avatar,
        avatarPublicId
    })
    console.log("User", newUser)
    const token = jwt.sign(

        { id: newUser.id },
        process.env.JWTSECRETKEY,
        { expiresIn: '7d' }

    )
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

    res.status(201).json({

        message: "Registeration Completed Succesfully",
        success: true,
        user: newUser.id,
    })
}


//login    (http://localhost:5000/api/users/login)
export const LoginUserController = async (req, res) => {

    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(404).json({ message: "Name,Email & Password are required !" })
    }
    const existingUser = await User.findOne({ email })
    if (!existingUser) {
        return res.status(404).json({ message: "No , user with this Username" })
    }
    console.log("returned from ", existingUser)
    if (existingUser.status === "0") {
        return res.status(403).json({ message: "You are not allowed!" })
    }
    const ismatch = await bcrypt.compare(password, existingUser.password)
    if (!ismatch) {

        return res.status(404).json({ message: "User or password is wrong !" })
    }
    const token = jwt.sign(

        { id: existingUser.id },
        process.env.JWTSECRETKEY,
        { expiresIn: '7d' }

    )
    clearCache("users");



    return res.status(200).json({

        message: "Login Succesfull",
        success: true,
        token: token,
        id: existingUser.id,
        name: existingUser.name

    })

}

export const updatemyProfileController = async (req, res) => {
    const id = req.user.id;
    // console.log("id is :------",id)
    const { name, email, bio , contactNumber } = req.body;
    // if (!email) {
    //     return res.status(400).json({
    //         success: false,
    //         message: "Email is required"
    //     });
    // }
    const user = await User.findById(id);
    if (!user) {
        return res.status(404).json({
            success: false,
            message: "User not found"
        });
    }
    
    
    const updatedata = {}
    
    if (name) updatedata.name = name
    if (bio) updatedata.bio = bio
    if (contactNumber) updatedata.contactNumber = contactNumber
    if (email !== user.email) {
        const checkEmails = await User.findOne({ email })
        if (checkEmails) {
            return res.status(403).json({ message: "Alerady a user exists with this email !" })
        }
        updatedata.email = email
    }
    

    const updatedUser = await User.findByIdAndUpdate(
        id,
        { $set: updatedata },
        { new: true, runValidators: true }
    ).select("-password");

    if (!updatedUser) {
        return res.status(404).json({
            success: false, 
            message: "User not found"
        });
    }
   clearCache("users");

    return res.status(200).json({
        success: true,
        message: "Profile updated successfully",
        data: updatedUser
    });


}


//Update all fieldss
export const updateProfileController = async (req, res) => {
    const { id } = req.params;
    const { name, email, password, role, status } = req.body;

    // Email must always be provided
    if (!email) {
        return res.status(400).json({
            success: false,
            message: "Email is required"
        });
    }

    // Check user exists
    const user = await User.findById(id);
    if (!user) {
        return res.status(404).json({
            success: false,
            message: "User not found"
        });
    }

    // If email is changed, check uniqueness
    if (email !== user.email) {
        const emailExists = await User.findOne({ email });
        if (emailExists) {
            return res.status(409).json({
                success: false,
                message: "This email is already registered"
            });
        }
    }

    // Build update object
    const updateData = {
        email // always updated (same or new)
    };

    if (name) updateData.name = name;
    if (role) updateData.role = role;
    if (status) updateData.status = status;

    if (password) {
        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 6 characters"
            });
        }
        updateData.password = await bcrypt.hash(password, 10);
    }

    // Update
    const updatedUser = await User.findByIdAndUpdate(
        id,
        { $set: updateData },
        { new: true, runValidators: true }
    ).select("-password");

    clearCache("users");

    return res.status(200).json({
        success: true,
        message: "Profile updated successfully",
        data: updatedUser
    });
};

//user update password
export const changeMyPassword = async (req, res) => {
    const saltRounds = 10;
    const userId = req.user.id;

    const { oldpassword, newpassword } = req.body;

    if (!oldpassword || !newpassword) {
        return res.status(400).json({
            message: "Old password and new password are required",
            status: false
        });
    }

    // 1️⃣ Get user WITH password
    const user = await User.findById(userId).select("+password");

    if (!user) {
        return res.status(404).json({
            message: "User not found",
            status: false
        });
    }

    // 2️⃣ Compare old password
    const isMatch = await bcrypt.compare(oldpassword, user.password);

    if (!isMatch) {
        return res.status(401).json({
            message: "Incorrect old password",
            status: false
        });
    }

    // 3️⃣ Hash new password
    user.password = await bcrypt.hash(newpassword, saltRounds);

    // 4️⃣ Save updated user
    await user.save();
    clearCache("users");

    return res.status(200).json({
        message: "Password updated successfully",
        status: true
    });
};




export const updateAvatarController = async (req, res) => {
    const id = req.user.id;
    let avatar = ""
    let avatarPublicId = "";

    if (req.file) {
        avatar = req.file.path;
        avatarPublicId = req.file.filename
    }

    if (!avatar && !avatarPublicId) {
        return res.status(400).json({ message: "Avatar is required !" })
    }

    const updatedUser = await User.findByIdAndUpdate(
        id, {
            avatar :  avatar,
            avatarPublicId : avatarPublicId
        },
        { new: true, runValidators: true }
    ).select("-password");  
     if (!updatedUser){
        return res.status(404).json({
            success: false,
            message: "User not found"
        });
    }
    clearCache("users");

    return res.status(200).json({
        success: true,
        message: "Avatar updated successfully",
        data: updatedUser
    })
    }
   