import express from "express";
import { getLoginHistoryController, saveGoogleLoginHistory } from "../controllers/loginHistoryController.js";
import { asyncHandler } from "../../util/async-handler.js";
import protect from "../middlewares/auth.js";
import { cache } from "../middlewares/cache.js";

const route = express();

route.get( "/getAllLocations", protect, cache("loginHistory"), asyncHandler(getLoginHistoryController));
route.post( "/saveLoginDetails", protect, cache("loginHistory"), asyncHandler(saveGoogleLoginHistory));

export default route;
