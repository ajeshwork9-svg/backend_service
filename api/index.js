import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
dotenv.config();
import connectDB from '../config/db.js';
// import passport from 'passport';
// import GoogleStrategy from 'passport-google-oauth20';
// import session from'express-session';
import userRoute from '../src/routes/user.js'
import blogRoute from '../src/routes/blogs.js'
import adminRoute from '../src/routes/admin.route.js'
import authroute from '../src/routes/auth.route.js'
import { connectRedis } from '../config/redis.client.js';


// connectDB();


const app = express();

// middleware
app.use(cors());
app.use(express.json());
// app.use(session({
//     secret: process.env.SESSION_SECRET,
//     resave: false,
//     saveUninitialized: true
// }));

// app.use(passport.initialize());
// app.use(passport.session());



// routes 
app.get("/",(req,res) => 
    {
        res.send('Server is running!')
    });

app.use("/api/auth", authroute);

app.use("/api/admin",adminRoute);

app.use("/api/users",userRoute);

app.use("/api/blogs", blogRoute);

const startserver = async () => {
    await connectDB();
    await connectRedis()
}

// // server
// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => {
//   console.log(`Server running on port ${PORT}`);
// });

startserver();
export default app; // Vercel