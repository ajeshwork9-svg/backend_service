import express from "express";
import { createBlogController,getsearchBlogsController, getoneBlogConntroller, updateController, DeleteBlogController,getallBlogsController} from "../controllers/blogsController.js";
import { asyncHandler } from "../util/async-handler.js";
import protect from "../middlewares/auth.js";

const route = express();

//get all Blogs for admin
route.get("/getAllBlogs",protect,asyncHandler(getallBlogsController))

//search &filter
route.get("/",protect,asyncHandler(getsearchBlogsController))

// //get one blog
route.get("/getBlog/:id",protect,asyncHandler(getoneBlogConntroller))

//filter by category

// create blog
route.post("/add",protect,asyncHandler(createBlogController))


//update blog                        --->added 14:53
route.put("/update/:id",protect,asyncHandler(updateController))


//delete blog
route.delete("/delete/:id",protect,asyncHandler(DeleteBlogController))
            
//update blogs
route.get("/",protect,asyncHandler(getsearchBlogsController))

//<----
export default route;