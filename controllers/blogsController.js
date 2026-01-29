import Blogs from "../models/blogs.js";



//create

export const createBlogController = async (req, res) => {
    const userId = req.user.id;
    const { title, content, category } = req.body;
    if (!userId) {
        return res.status(404).json({ message: "user not found", success: false })
    }
    if (!title || !content || !category) {
        return res.status(404).json({ message: "Category, title and content is required", success: false })
    }
    const blog = await Blogs.create(
        {
            userId,
            category,
            title,
            content,

        })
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

//get search and filter
export const getsearchBlogsController = async (req, res) => {
    const { search, category, page = 1, limit = 10 } = req.query;

    const query = {}
    const Skip = (Number(page) - 1) * Number(limit);


    if (search) {
        query.$text = { $search: search }
    }
    if (category) {
        query.category = category
    }

    const blogs = await Blogs.find(query)
        .sort({ createdAt: -1 })
        .skip(Skip)
        .limit(Number(limit));

    const totalblogs = blogs.length;


    const totalBlogs = await Blogs.countDocuments(query)




    return res.status(200).json(
        {
            pagination: {
                limit,
                totalBlogs,
                currentPage: Number(page),
                totalPages: Math.ceil(totalblogs / limit),
                limit: Number(limit),
                hasNextPage: Skip + blogs.length < totalblogs,
                hasPrevPage: Number(page) > 1

            },
            message: "Succesful !",
            success: true,
            totalblogs,
            blogs
        })
}

//get one by id 
export const getoneBlogConntroller = async (req, res) => {
    const { id } = req.params;
    const _id = id
    const blog = await Blogs.findOne({ _id })
    if (!blog) {
        return res.status(404).json({ message: "Blog not found", success: false })
    }
    return res.status(200).json({ message: "success", blog, sucess: true })

}

//update one
export const updateController = async (req, res) => {
    const { id } = req.params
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

    return res.status(200).json({ message: "Updated", success: true, updated: updatedBlog })



}
// Delete One
export const DeleteBlogController = async (req, res) => {
    const blogId = req.params.id


    const deletedBlog = await Blogs.findByIdAndDelete(blogId);

    if (!deletedBlog) {

        return res.status(404).json({ message: "Blog not found", success: false })

    }

    return res.status(200).json({ message: 'Blog deleted successfully', data: deletedBlog.title, success: true });


}