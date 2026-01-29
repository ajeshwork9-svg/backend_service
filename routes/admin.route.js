import express from "express";
import { DashboardStatController } from "../controllers/dashboardController.js";
import { asyncHandler } from "../util/async-handler.js";
import protect from "../middlewares/auth.js";

const route = express();

//stats
route.use("/stats",protect,asyncHandler(DashboardStatController));
//update role



export default route;
