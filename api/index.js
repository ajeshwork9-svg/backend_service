import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import userRoute from '../routes/user.js'
import blogRoute from '../routes/blogs.js'

dotenv.config();
connectDB()

const app = express();

// middleware
app.use(cors());
app.use(express.json());



// routes 
app.use("/users", userRoute);
app.use("/blogs", blogRoute)

// server
// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => {
//   console.log(`Server running on port ${PORT}`);
// });


export default app; // Vercel
