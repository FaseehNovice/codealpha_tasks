import User from "../models/user.model.js";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { generateTokenAndSetCookie } from "../lib/utils/generateToken.js";

export const signup = async (req, res) => {
    try {
        const { fullName, username, email, password } = req.body

        //email regex to validate its format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;;

        if(!emailRegex.test(email)){
            return res.status(400).json({error: "Invalid Email Format"});
        }

        const existingUser = await User.findOne({username});
        if(existingUser){
            return res.status(400).json({error: "Username is already taken"})
        }

        const existingEmail = await User.findOne({email});
        if(existingEmail){
            return res.status(400).json({error: "Email is already taken"})
        }
        
        if(password.lenght < 6){
            return res.status(400).json({error: "Password must be at least 6 characters long"});
        }

        //hash password
        //salt is unique, random string added to each password before it is hashed
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new User({
            username,
            fullName,
            email,
            password: hashedPassword
        })

        if(newUser){
            await newUser.save();
            generateTokenAndSetCookie(newUser._id, res);
        
            res.status(201).json({
                _id: newUser._id,
                fullName: newUser.fullName,
                username: newUser.username,
                email: newUser.email,
                followers: newUser.followers,
                following: newUser.following,
                profileImg: newUser.profileImg,
                coverImg: newUser.coverImg,
            })
        }
        else{
            res.status(400).json({error: "Invalid User Data"});
        }

    } catch (error) {
        console.log("Error in signup controller", error.message);
        res.status(500).json({error: "Internal Server Error"});
    }
}

export const login = async (req, res) => {
    try {
        const {username , password} = req.body;
        const user = await User.findOne({username});

        //?. is optional chaining if user exists give user.password else user is null or undefined 
        // || """ if it is undefined the Bcrypt will compare it with empty string
        const isPasswordCorrect = await bcrypt.compare(password, user?.password || "");

        generateTokenAndSetCookie(user._id, res);

        res.status(200).json({
                _id: user._id,
                fullName: user.fullName,
                username: user.username,
                email: user.email,
                followers: user.followers,
                following: user.following,
                profileImg: user.profileImg,
                coverImg: user.coverImg,           
        })
    
    } catch (error) {
        
        console.log("Error in login controller ", error.message);
        res.status(500).json({error: "Internal Server Error"});

    }
}

export const logout = async (req, res) => {
    try {
        res.cookie("jwt", "", {maxAge:0});
        res.status(200).json({message: "Logged out Succesfully"});
    } catch (error) {
        console.log("Error in Logout Controller ", error.message);
        res.status(500).json({error: "Internal Server Error"});
    }
}