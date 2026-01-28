import express from "express";
import { createBlogController,getBlogsController, getoneBlogConntroller } from "../controllers/blogsController.js";
import { asyncHandler } from "../util/async-handler.js";
import protect from "../middlewares/auth.js";

const route = express();

//get all Blogs for admin
route.get("/access-users-admin",protect,asyncHandler(getBlogsController))

// //get one user
route.get("/get-one-blog/:id",protect,asyncHandler(getoneBlogConntroller))

// route.post("/update/:id",protect,asyncHandler(createBlogController))

// route.put("/updatePassword/:email",protect,asyncHandler(updatePassword))

// route.delete("/deleteuser/:id",protect,asyncHandler(DeleteUserController))


export default route;