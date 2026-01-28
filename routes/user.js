import express from "express";
import { RegoisterUserController,LoginUserController,getUser,getOneUser,updatePassword,DeleteUserController} from "../controllers/userController.js";
import protect from "../middlewares/auth.js";
import { asyncHandler } from "../util/async-handler.js";

const route = express();

//get all users
route.get("/",protect,asyncHandler(getUser))

//get one user
route.get("/:email",protect,asyncHandler(getOneUser))

route.post("/register",asyncHandler(RegoisterUserController))

route.post("/Login", asyncHandler(LoginUserController))

route.put("/updatePassword/:email",protect,asyncHandler(updatePassword))

route.delete("/deleteuser/:id",protect,asyncHandler(DeleteUserController))


export default route;