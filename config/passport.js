import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20"; // Best practice ESM import
import User from "../src/models/Users.js";
import dotenv from "dotenv";

dotenv.config(); 

passport.use(new GoogleStrategy(
    {
        
        clientID: process.env.GOOGLE_CLIENT_ID, 
        clientSecret: process.env.GOOGLE_SECRET,
        callbackURL: process.env.CALLBACK_URL
    },
    // The verify function MUST be inside the GoogleStrategy parentheses
    async (accessToken, refreshToken, profile, done) => {
        try {
            // Check if user with googleId exists
            let user = await User.findOne({ googleId: profile.id });

            // Check if user exists with email (Account Linking)
            if (!user) {
                user = await User.findOne({ email: profile.emails[0].value });
                
                if (user) {
                    // Link Google account to existing email account
                    user.googleId = profile.id; 
                    await user.save();
                }
            }

            // Create a new user if none found
            if (!user) {
                user = await User.create({
                    googleId: profile.id,
                    email: profile.emails[0].value,
                    name: profile.displayName,
                    avatar: profile.photos[0].value
                });
            }

            return done(null, user);
        } catch (err) {
            return done(err, null);
        }
    }
));