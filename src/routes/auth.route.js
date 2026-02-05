import express from "express";
import { RegoisterUserController,LoginUserController,} from "../controllers/authController.js";
import { asyncHandler } from "../../util/async-handler.js";
import { validate } from "../middlewares/validate.js";
import { RegisterSchema , LoginSchema} from "../validators/auth.validation.js";
import protect from "../middlewares/auth.js";
import { Admin } from "../middlewares/admin.js";
import upload from "../middlewares/upload.middelware.js";
const route = express();



route.post("/register",upload.single("avatar"),validate(RegisterSchema),protect,Admin,asyncHandler(RegoisterUserController))

route.post("/login",validate(LoginSchema), asyncHandler(LoginUserController))




export default route;