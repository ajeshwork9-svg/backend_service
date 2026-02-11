import User from "../models/Users.js"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"
import redisClient from "../../config/redis.client.js"
import { clearCache } from "../../util/cache.handler.js";
import LoginHistory from "../models/LoginHistory.js";
import axios from "axios";

export const googleAuthCallback = async (req, res) => {
    try{
        const user = await User.findById(req.user.id)
        if(user && user.status==="0"){
            return res.redirect(`${process.env.SERVER_URL}/login?error=notallowed`)
        }
        //GENERATE JWT TOKEN
        const token = jwt.sign(
            { id: req.user.id, role: req.user.role },process.env.JWTSECRETKEY,
            { expiresIn: '7d' }
        );
        // res.status(200).json({
        //     message: "Login Successful",
        //     success: true,
        //     token: token
        // })

        return res.redirect(`${process.env.SERVER_URL}/login?token=${token}`);
    } catch (error) {
        console.log("Google Auth Error:", error);
        return res.redirect(`${process.env.SERVER_URL}/login?error=servererror`);
    }
}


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
    // if (!avatar && !avatarPublicId) 
    // {
    //     return res.status(400).json({ message: "Avatar is required !" })    
    // }
    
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
    //console.log("User", newUser)
    const token = jwt.sign(

        { id: newUser.id },
        process.env.JWTSECRETKEY,
        { expiresIn: '7d' }

    )
    clearCache("users");

    res.status(201).json({

        message: "Registeration Completed Succesfully",
        success: true,
        user: newUser.id,
    })
}


//login    (http://localhost:5000/api/users/login)
export const LoginUserController = async (req, res) => {

    const { email, password,latitude, longitude, device  } = req.body;
    if (!email || !password) {
        return res.status(400).json({ message: "Name,Email & Password are required !" })
    }
    const existingUser = await User.findOne({ email });
    if (!existingUser) {
        return res.status(404).json({ message: "No , user with this Username" })
    }
    //console.log("returned from ", existingUser)
    if (existingUser.status === "0") {
        return res.status(403).json({ message: "You are not allowed!" })
    }
    const ismatch = await bcrypt.compare(password, existingUser.password)
    if (!ismatch) {

        return res.status(404).json({ message: "User or password is wrong !" })
    }
    const ip =
        req.headers["x-forwarded-for"]?.split(",")[0] ||
        req.headers["x-real-ip"] ||
        "";

    let locationData={};
    if (latitude != null && longitude != null) {
        try{
            const response = await axios.get(`https://nominatim.openstreetmap.org/reverse`,
                {
                    params:{
                        lat: latitude,
                        lon: longitude,
                        format: "json",
                    },
                    headers:{
                        "User-Agent": "admin-dashboard",
                    },
                }
            );
            const address= response.data.address;
            locationData= {
                country : address.country || "",
                region : address.state || "",
                city: address?.city || address?.town || address?.village || "",
            };
        }
        catch(err){
            console.log(err);
            console.log("IP location fetch failed");
        }
    }
    
    const existingHistory = await LoginHistory.findOne({ user: existingUser._id,});
    if(!existingHistory){
        await LoginHistory.create({
            user: existingUser._id,
            lastLogin: new Date(),
            latitude,
            longitude,
            ipAddress: ip,
            device,
            ...locationData,
        })
    }
    else{
        existingHistory.lastLogin = new Date();
        existingHistory.ipAddress = ip;
        existingHistory.device= device;
        existingHistory.latitude = latitude;
        existingHistory.longitude = longitude;
        existingHistory.country= locationData.country;
        existingHistory.region = locationData.region;
        existingHistory.city= locationData.city;

        await existingHistory.save();
    }

    const token = jwt.sign(

        { id: existingUser.id , role: existingUser.role},
        process.env.JWTSECRETKEY,
        { expiresIn: '7d' }

    )
    clearCache("users");

    return res.status(200).json({

        message: "Login Succesfull",
        success: true,
        token: token,
        id: existingUser.id,

    })

}