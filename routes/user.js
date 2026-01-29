import express from "express";
import { RegoisterUserController,updateProfileController,LoginUserController,getUser,getOneUser,updatePassword,DeleteUserController} from "../controllers/userController.js";
import protect from "../middlewares/auth.js";
import { asyncHandler } from "../util/async-handler.js";

const route = express();

//get all users
route.get("/",protect,asyncHandler(getUser))

//get one user
route.get("/:id",protect,asyncHandler(getOneUser))

route.post("/register",asyncHandler(RegoisterUserController))

route.post("/login", asyncHandler(LoginUserController))

route.put("/updateprofile/:id",protect,updateProfileController)

route.put("/updatePassword/:id",protect,asyncHandler(updatePassword))

route.delete("/deleteuser/:id",protect,asyncHandler(DeleteUserController))


export default route;