import express from "express";
import { createBlogController,getsearchBlogsController, getoneBlogConntroller, updateController, UpdateStatusBlog,getallBlogsController} from "../controllers/blogsController.js";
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

//delete blog
route.patch("/update/:id/:action",protect,asyncHandler(UpdateStatusBlog))


//update blog                       
route.patch("/:id",validate(UpdateblogSchema),protect,asyncHandler(updateController))



            


//<----
export default route;
