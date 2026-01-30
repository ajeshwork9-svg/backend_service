import express from "express";
import { getMyProfile,updateProfileController,getUser,getOneUser,updatemyProfileController,DeleteUserController} from "../controllers/userController.js";
import protect from "../middlewares/auth.js";
import { asyncHandler } from "../util/async-handler.js";
import { Admin } from "../middlewares/admin.js";

const route = express();

//get user details 
route.get("/myprofile",protect,asyncHandler(getMyProfile))

//get all users
route.get("/profiles",protect,Admin,asyncHandler(getUser))

route.put("/myprofile/update",protect,asyncHandler(updatemyProfileController))

//get one user
route.get("/:id",protect,asyncHandler(getOneUser))

route.put("/:id",protect,asyncHandler(updateProfileController))



// route.put("/profile/:id",protect,asyncHandler(updatePassword))

route.delete("/:id",protect,Admin,asyncHandler(DeleteUserController))


export default route;