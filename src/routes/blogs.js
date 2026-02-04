import express from "express";
import { createBlogController,getsearchBlogsController, getoneBlogConntroller, updateController, DeleteBlogController,getallBlogsController} from "../controllers/blogsController.js";
import { asyncHandler } from "../../util/async-handler.js";
import protect from "../middlewares/auth.js";
import { validate } from "../middlewares/validate.js";
import { blogSchema , UpdateblogSchema} from "../validators/blogs.val.js";
import { cache } from "../middlewares/cache.js";

const route = express();

//get all Blogs for admin & filter
route.get("/",protect,cache("blogs"),asyncHandler(getsearchBlogsController))

// //get one user
route.get("/:id",protect,asyncHandler(getoneBlogConntroller))

//filter by category


// create blog
route.post("/",validate(blogSchema),protect,asyncHandler(createBlogController))


//update blog                        --->added 14:53
route.patch("/:id",validate(UpdateblogSchema),protect,asyncHandler(updateController))


//delete blog
route.delete("/:id",protect,asyncHandler(DeleteBlogController))
            


//<----
export default route;
