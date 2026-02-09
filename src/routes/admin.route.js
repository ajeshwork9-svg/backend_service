import express from "express";
import { DashboardStatController} from "../controllers/dashboardController.js";
import { UserStatusController, deleteUsersInBulk , deleteInBulkBlogs } from "../controllers/adminController.js";
import { asyncHandler } from "../../util/async-handler.js";
import protect from "../middlewares/auth.js";
import { Admin } from "../middlewares/admin.js";

const route = express();

//stats
route.get("/stats",protect,Admin,asyncHandler(DashboardStatController));
//update role

//delete bulk users
route.patch("/delete/many",protect,Admin, asyncHandler(deleteUsersInBulk))

//delete bulk blogs
route.patch("/delete/blogs",protect,Admin, asyncHandler(deleteInBulkBlogs))

//delete or restore user
route.patch("/user/status/:id/:action",protect,Admin,asyncHandler(UserStatusController))


export default route;
