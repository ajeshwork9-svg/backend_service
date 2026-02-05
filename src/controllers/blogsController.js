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

    let { search, filter, page = 1, limit = 10 } = req.query;

    // Validate inputs
    page = Math.max(1, parseInt(page) || 1);
    limit = Math.max(1, parseInt(limit) || 10);
    const skip = (page - 1) * limit;

    const query = { isDeleted: { $ne: true } };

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

    const blog = await Blogs.findOne({ _id: id, isDeleted: { $ne: true } }).populate("user", "name");
    if (!blog) {
        return res.status(404).json({ message: "Blog not found", success: false })
    }
    return res.status(200).json({ message: "success", blog, success: true })
}

//update one
export const updateController = async (req, res) => {
    const { id } = req.params;
    const userid = req.user.id;
    const user = await User.findById(userid).select("role");
    if (user.role === "user") {
        const blog = await Blogs.findById(id).select("user");
        if (blog.user.toString() !== userid) {
            return res.status(403).json({ message: "You are not authorized to update this blog", success: false })
        }
        const { title, content, category } = req.body;
        if (!id) {
            return res.status(404).json(
                {
                    message: "No Blog is selected",
                    succes: false,
                })
        }
        const updateData = {}
        if (title) {
            updateData.title = title;
        };
        if (content) {
            updateData.content = content;
        };
        if (category) {
            updateData.category = category;
        }
        const updatedBlog = await Blogs.findByIdAndUpdate(
            id,

            { $set: updateData },
            {
                new: true,
                runValidators: true
            }

        )
        if (!updatedBlog) {
            return res.status(404).json({ message: "Blog not found", success: false });
        }

        clearCache("blogs");

        return res.status(200).json({ message: "Updated", success: true, updated: updatedBlog })

    }

    const { title, content, category } = req.body;
    if (!id) {
        return res.status(404).json(
            {
                message: "No Blog is selected",
                succes: false,
            })
    }
    const updateData = {}
    if (title) {
        updateData.title = title;
    };
    if (content) {
        updateData.content = content;
    };
    if (category) {
        updateData.category = category;
    }
    const updatedBlog = await Blogs.findByIdAndUpdate(
        id,

        { $set: updateData },
        {
            new: true,
            runValidators: true
        }

    )
    if (!updatedBlog) {
        return res.status(404).json({ message: "Blog not found", success: false });
    }

    clearCache("blogs");

    return res.status(200).json({ message: "Updated", success: true, updated: updatedBlog })



}
// Delete One
export const DeleteBlogController = async (req, res) => {
    const blogId = req.params.id
    const userid = req.user.id;
    const user = await User.findById(userid).select("role");
    if (user.role === "user") {
        const blog = await Blogs.findById(blogId).select("user");
        if (blog.user.toString() !== userid) {
            return res.status(403).json({ message: "You are not authorized to delete this blog", success: false })
        }
        const deletedBlog = await Blogs.findByIdAndUpdate(
            blogId,
            { $set: { isDeleted: true } },
            { new: true })
            .select("title");
        if (!deletedBlog) {

            return res.status(404).json({ message: "Blog not found", success: false })
        }
        clearCache("blogs");
        return res.status(200).json({ message: 'Blog deleted successfully', data: deletedBlog.title, success: true });
    }


    const deletedBlog = await Blogs.findByIdAndUpdate(
        blogId,
        { $set: { isDeleted: true } },
        { new: true })
        .select("title");

    if (!deletedBlog) {

        return res.status(404).json({ message: "Blog not found", success: false })

    }
    clearCache("blogs");

    return res.status(200).json({ message: 'Blog deleted successfully', data: deletedBlog.title, success: true });


}