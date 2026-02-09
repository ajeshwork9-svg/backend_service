import redisClient from "../../config/redis.client.js";
import Blogs from "../models/blogs.js";
import { clearCache } from "../../util/cache.handler.js";
import User from "../models/Users.js";


//create

export const createBlogController = async (req, res) => {
    const user = req.user.id;
    const { title, content, category } = req.body;
    if (!user) {
        return res.status(404).json({ message: "user not found", success: false })
    }
    if (!title || !content || !category) {
        return res.status(404).json({ message: "Category, title and content is required", success: false })
    }
    const blog = await Blogs.create(
        {
            user,
            category,
            title,
            content,

        })
    // const keys = await redisClient.keys("blogs:*")
    // if (keys.length)
    // {
    //     await redisClient.del(keys)
    // }
    clearCache("blogs");

    return res.status(200).json({ message: "Saved !", data: blog, success: true })

}

//get all 
export const getallBlogsController = async (req, res) => {
    const { page = 1, limit = 10 } = req.query
    const Skip = (Number(page) - 1) * Number(limit);
    const [data, totalblogs] = await Promise.all([Blogs.find({})
        .sort({ createdAt: -1 })
        .skip(Skip)
        .limit(Number(limit))
        .lean(),
    Blogs.countDocuments()
    ])

    return res.status(201).json({
        pagination: {
            limit,
            totalblogs,
            currentPage: Number(page),
            totalPages: Math.ceil(totalblogs / limit),
            limit: Number(limit),
            hasNextPage: Skip + data.length < totalblogs,
            hasPrevPage: Number(page) > 1

        },
        message: "All Blogs !",
        success: true,
        data: data
    })
}

//filter and search
export const getsearchBlogsController = async (req, res) => {

    let { isDeleted, search, filter, page = 1, limit = 10 } = req.query;

    // Validate inputs
    page = Math.max(1, parseInt(page) || 1);
    limit = Math.max(1, parseInt(limit) || 10);
    const skip = (page - 1) * limit;

    let query = {isDeleted: {$ne : true}};
    if (isDeleted === "true") {
        query.isDeleted = true;
    } 

    // Text search 
    if (search && search.trim()) {
        const searchTerm = search.trim();
        const escapedSearchTerm = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

        query.$or = [
            { title: { $regex: escapedSearchTerm, $options: 'i' } },
            { content: { $regex: escapedSearchTerm, $options: 'i' } }
            // Add more fields if needed
        ];
    }

    // Category filter (works with or without search)
    if (filter && filter.trim()) {
        query.category = filter.trim();
    }

    //  no search query, this will return ALL blogs
    // (filter will still be applied if provided)

    const [blogs, totalBlogs] = await Promise.all([
        Blogs.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean()
            .populate("user", "name"),

        Blogs.countDocuments(query)
    ]);

    const response = {
        pagination: {
            limit: limit,
            totalBlogs: totalBlogs,
            currentPage: page,
            totalPages: Math.ceil(totalBlogs / limit),
            hasNextPage: skip + blogs.length < totalBlogs,
            hasPrevPage: page > 1
        },
        message: blogs.length > 0
            ? "Blogs fetched successfully"
            : "No blogs found",
        success: true,
        data: blogs
    };
    //console.log("cacheKey:", res.locals.cachekey);
    //console.log("response:", response);


    await redisClient.setEx(
        res.locals.cachekey,
        60,
        JSON.stringify(response)
    )

    return res.status(200).json(response)


}

//get one by id 
export const getoneBlogConntroller = async (req, res) => {
    const id = req.params.id;

    const blog = await Blogs.findOne({ _id: id }).populate("user", "name");
    if (!blog) {
        return res.status(404).json({ message: "Blog not found", success: false })
    }
    return res.status(200).json({ message: "success", blog, success: true })
}

//update one
export const updateController = async (req, res) => {
        const { id } = req.params;
    const userId = req.user.id;

    if (!id) {
      return res.status(400).json({ message: "Blog id is required" });
    }

    const user = await User.findById(userId).select("role");
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    const blog = await Blogs.findById(id).select("user");
    if (!blog) {
      return res.status(404).json({ message: "Blog not found" });
    }

    // ownership check
    if (user.role === "user" && blog.user.toString() !== userId) {
      return res.status(403).json({
        message: "You are not authorized to update this blog",
        success: false
      });
    }

    const { title, content, category } = req.body;

    const updateData = {};
    if (title) updateData.title = title;
    if (content) updateData.content = content;
    if (category) updateData.category = category;

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ message: "No fields to update" });
    }

    const updatedBlog = await Blogs.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    clearCache("blogs");

    return res.status(200).json({
      message: "Updated",
      success: true,
      updated: updatedBlog
    });
}

//Status Delete or Restore
export const UpdateStatusBlog = async (req, res) => {
    try {
        const blogId = req.params.id;
        const userId = req.user.id;
        const userRole = req.user.role; // Assuming role is in req.user
        const action = req.params.action; // "delete" or "restore"

        // Validate action
        if (!action || !["delete", "restore"].includes(action)) {
            return res.status(400).json({ 
                message: "Invalid action. Use 'delete' or 'restore'", 
                success: false 
            });
        }

        // Determine update data
        const updatedData = action === "delete" 
            ? { isDeleted: true, deletedAt: new Date() }
            : { isDeleted: false, restoredAt: new Date() };
        
        const message = action === "delete" 
            ? "Blog deleted successfully" 
            : "Blog restored successfully";

        // Find blog first to check ownership
        const blog = await Blogs.findById(blogId);
        if (!blog) {
            return res.status(404).json({ 
                message: "Blog not found", 
                success: false 
            });
        }

        // Authorization check
        if (userRole === "user" && blog.user.toString() !== userId) {
            return res.status(403).json({ 
                message: "You are not authorized to modify this blog", 
                success: false 
            });
        }

        // Update the blog
        const updatedBlog = await Blogs.findByIdAndUpdate(
            blogId,
            { $set: updatedData },
            { new: true }
        ).select("title isDeleted updatedAt");

        if (!updatedBlog) {
            return res.status(404).json({ 
                message: "Blog not found", 
                success: false 
            });
        }

        // Clear cache
        clearCache("blogs");
        clearCache(`blog:${blogId}`);

        return res.status(200).json({ 
            message, 
            data: updatedBlog, 
            success: true 
        });

    } catch (error) {
        console.error(`Error in blog ${req.query.action}:`, error);
        
        if (error.name === 'CastError') {
            return res.status(400).json({ 
                message: "Invalid blog ID", 
                success: false 
            });
        }

        return res.status(500).json({ 
            message: "Internal server error", 
            success: false 
        });
    }
};