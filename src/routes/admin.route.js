import express from "express";
import { DashboardStatController} from "../controllers/dashboardController.js";
import { DeleteUserController, deleteUsersInBulk , deleteInBulkBlogs} from "../controllers/adminController.js";
import { asyncHandler } from "../../util/async-handler.js";
import protect from "../middlewares/auth.js";
import { Admin } from "../middlewares/admin.js";

const route = express();

//stats
route.get("/stats",protect,Admin,asyncHandler(DashboardStatController));
//update role

//delete bulk
route.patch("/delete/many",protect,Admin, asyncHandler(deleteUsersInBulk))

route.patch("/delete/blogs",protect,Admin, asyncHandler(deleteInBulkBlogs))

//delete user
route.patch("/delete/:id",protect,Admin,asyncHandler(DeleteUserController))


export default route;
