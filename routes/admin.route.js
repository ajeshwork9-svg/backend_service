import express from "express";
import { DashboardStatController } from "../controllers/dashboardController.js";
import { asyncHandler } from "../util/async-handler.js";
import protect from "../middlewares/auth.js";
import { Admin } from "../middlewares/admin.js";

const route = express();

//stats
route.use("/stats",protect,Admin,asyncHandler(DashboardStatController));
//update role



export default route;
