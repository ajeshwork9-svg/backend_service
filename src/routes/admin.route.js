import express from "express";
import { DashboardStatController} from "../controllers/dashboardController.js";
import { UserStatusController, UpdateUsersInBulk , UpdateInBulkBlogs } from "../controllers/adminController.js";
import { asyncHandler } from "../../util/async-handler.js";
import protect from "../middlewares/auth.js";
import { Admin } from "../middlewares/admin.js";

const route = express();

//stats
route.get("/stats",protect,Admin,asyncHandler(DashboardStatController));
//update role

//(delete/restore) bulk users
route.patch("/update/users/status/:action",protect,Admin, asyncHandler(UpdateUsersInBulk))

//(delete/restore) bulk blogs
route.patch("/update/blogs/:action",protect,Admin, asyncHandler(UpdateInBulkBlogs))

//(delete or restore) 1 user
route.patch("/user/status/:id/:action",protect,Admin,asyncHandler(UserStatusController))



export default route;
