import User from "../models/Users.js"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"


//get all user
export const getUser = async (req, res) => {
    
        const oneuser = await User.find().select('-password');
        return res.status(200).json({ usser: oneuser, message: "User has send",success:true });


   
}


//get user by id   (http://localhost:5000/api/users/a@gmail.com)
export const getOneUser = async (req, res) => {
    
        const { email } = req.params;
        const validUser = await User.findOne({ email }).select('-password');
        if (!validUser) {
            return res.status(404).json({ message: "User Dont Found !" })
        }
        console.log(typeof validUser);

        return res.status(200).json({
            message: 'User found',
            user: validUser,
        });
    
};

// //test user : {
//     "name":"Ajesh",
//     "email":"ajesh@gmail.com",
//     "password"  : "tester"
    
// }

//create user  (http://localhost:5000/api/users/register)
export const RegoisterUserController = async (req, res) => {
    
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.status(404).json({ message: "Name,Email & Password are required !" })
        }
        const existingUser = await User.findOne({ email })
        if (existingUser) {
            return res.status(409).json({ message: "Alredy a user exists" })
        }
        const saltround = 10;
        const hasshedpswrd = await bcrypt.hash(password, saltround)
        const newUser = await User.create({
            name,
            email,
            password: hasshedpswrd
        })
        console.log("User", newUser)
        const token = jwt.sign(

            { id: newUser.id },
            process.env.JWTSECRETKEY,
            { expiresIn: '7d' }

        )

        res.status(201).set.cookie("token",token,
            {
                httpOnly : true,
                secure : true,
                samesite: "none",
                maxAge : 7 * 24 * 60 * 60 * 1000
            }).json({

            message: "Registeration Completed Succesfully",
            success: true
        })
    
}

//login    (http://localhost:5000/api/users/register)
export const LoginUserController = async (req, res) => {
    
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(404).json({ message: "Name,Email & Password are required !" })
        }
        const existingUser = await User.findOne({ email })
        if (!existingUser) {
            return res.status(404).json({ message: "No , user with this Username" })
        }
        const ismatch = await bcrypt.compare(password, existingUser.password)
        if (!ismatch) {

            return res.status(404).json({ message: "User or password is wrong !" })
        }
        const token = jwt.sign(

            { id: existingUser.id },
            process.env.JWTSECRETKEY,
            { expiresIn: '7d' }

        )

       return res.status(201).cookie("token",token,
            {
                httpOnly : true,
                secure : true,
                samesite: "none",
                maxAge : 7 * 24 * 60 * 60 * 1000
            }).json({

            message: "Login Succesfull",
            success: true,
            
        })

   
}


//update   (http://localhost:5000/api/users/updatePassword/:email)
export const updatePassword = async (req, res) => {
    const { email } = req.params
    const { oldpassword, newpassword } = req.body;

    if (!oldpassword || !newpassword) {
        return res.status(400).json({ error: 'Old and new passwords are required' });
    }

    if (newpassword.length < 6) {
        return res.status(400).json({ error: 'New password must be at least 6 characters' });
    }
    
        const user = await User.findOne({ email }).select('+password');

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Check if old password is correct
        const isMatch = await bcrypt.compare(oldpassword, user.password);
        if (!isMatch) {
            return res.status(401).json({ error: 'Old password is incorrect' });
        }

        const hashedPassword = await bcrypt.hash(newpassword, 10);

        user.password = hashedPassword
        await user.save()
        const userResponse = user.toObject();
        delete userResponse.password;
        res.status(200).json({ data: userResponse });

        
}

//delete   (http://localhost:5000/api/users/deleteuser/:id)

export const DeleteUserController =async (req,res)=>{
    const userId= req.params.id
    

        const deletedUser = await User.findByIdAndDelete(userId);

        if(!deletedUser){
            
            return res.status(404).json({message: "User not found"})

        }

        return res.status(200).json({ message: 'User deleted successfully', data: deletedUser });
        
    
}
