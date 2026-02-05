import express from "express";
import { getMyProfile,updateProfileController,getUser,getOneUser,changeMyPassword,updatemyProfileController} from "../controllers/userController.js";
import { updateAvatarController, deleteAvatarController } from "../controllers/user.avatar.controller .js";
import protect from "../middlewares/auth.js";
import { asyncHandler } from "../../util/async-handler.js";
import { Admin } from "../middlewares/admin.js";
import { validate } from "../middlewares/validate.js";
import { updateuserSchema,updatePassSchema,myprofileSchema } from "../validators/user.validation.js";
import { cache } from "../middlewares/cache.js";
import upload from "../middlewares/upload.middelware.js";
const route = express();

//get user details 
route.get("/myprofile",protect,asyncHandler(getMyProfile))

//get all users
route.get("/profiles",protect,Admin,cache("users"),asyncHandler(getUser))

route.patch("/myprofile/update",validate(myprofileSchema),protect,asyncHandler(updatemyProfileController))

route.put("/update/password/myprofile",validate(updatePassSchema),protect,asyncHandler(changeMyPassword))

//delete avatar
route.delete("/myprofile/delete/myprofile/image",protect,asyncHandler(deleteAvatarController))

//update my profile
route.patch("/myprofile/update/myprofile/image",upload.single("avatar"),protect,asyncHandler(updateAvatarController))



//get one user
route.get("/:id",protect,Admin,asyncHandler(getOneUser))

route.patch("/:id",validate(updateuserSchema),protect,Admin,asyncHandler(updateProfileController))




export default route;