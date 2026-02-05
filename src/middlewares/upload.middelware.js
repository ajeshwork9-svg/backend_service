import dotenv from 'dotenv';
dotenv.config(); 
import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import cloudinary from "../../config/cloudnary.config.js";

const storage = new CloudinaryStorage({
    cloudinary,
    params: {
        folder: "users",
        allowed_formats: ["jpg", "jpeg", "png"],
        transformation: [{ width: 500, height: 500 }],
    }
})
//console.log("Details : ", process.env.CLOUDINARY_CLOUD_NAME )
//console.log("Details : ",  process.env.CLOUDINARY_API_KEY)
//console.log("Details : ",process.env.CLOUDINARY_API_SECRET)



const upload = multer({ storage });

export default upload; 