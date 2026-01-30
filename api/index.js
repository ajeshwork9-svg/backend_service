import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import userRoute from '../routes/user.js'
import blogRoute from '../routes/blogs.js'
import adminRoute from '../routes/admin.route.js'
import authroute from '../routes/auth.route.js'

dotenv.config();
connectDB()

const app = express();

// middleware
app.use(cors());
app.use(express.json());



// routes 
app.get("/",(req,res) => 
    {
        res.send('Server is running!')
    });

app.use("/api/auth", authroute);

app.use("/api/dashboard",adminRoute);

app.use("/api/users",userRoute);

app.use("/api/blogs", blogRoute);

// server
// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => {
//   console.log(`Server running on port ${PORT}`);
// });


export default app; // Vercel