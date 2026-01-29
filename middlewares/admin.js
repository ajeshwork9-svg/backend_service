export const Admin = (req,res,next) => 
    {
        if (req.user.role !== "admin")
        {
            return res.status(404).json({message : "This Route is only for admin.",status : false})
        }
    next()
    }