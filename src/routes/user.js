import express from "express";
import { getMyProfile,updateProfileController,getUser,getOneUser,changeMyPassword,updatemyProfileController} from "../controllers/userController.js";
import protect from "../middlewares/auth.js";
import { asyncHandler } from "../../util/async-handler.js";
import { Admin } from "../middlewares/admin.js";
import { validate } from "../middlewares/validate.js";
import { updateuserSchema,updatePassSchema,myprofileSchema } from "../validators/user.validation.js";
import { cache } from "../middlewares/cache.js";
const route = express();

//get user details 
route.get("/myprofile",protect,Admin,asyncHandler(getMyProfile))

//get all users
route.get("/profiles",cache("users"),protect,Admin,asyncHandler(getUser))

route.put("/myprofile/update",validate(myprofileSchema),protect,asyncHandler(updatemyProfileController))

route.put("/update/password/myprofile",validate(updatePassSchema),protect,asyncHandler(changeMyPassword))

//get one user
route.get("/:id",protect,Admin,asyncHandler(getOneUser))

route.patch("/:id",validate(updateuserSchema),protect,Admin,asyncHandler(updateProfileController))


export default route;