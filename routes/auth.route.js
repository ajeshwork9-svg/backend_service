import express from "express";
import { RegoisterUserController,LoginUserController,} from "../controllers/userController.js";
import { asyncHandler } from "../util/async-handler.js";


const route = express();



route.post("/register",asyncHandler(RegoisterUserController))

route.post("/login", asyncHandler(LoginUserController))




export default route;