import mongoose from "mongoose";

const userSchema = new mongoose.Schema({

    username: {
        type: String,
        required: true,
        unique: true
    },
    fullName: {
        type: String,
        required: true
    },
    password: {
        type: String,
        required: true,
        minLength: 6
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    followers: [ // since followers will be on type array
        { 
            type: mongoose.Schema.Types.ObjectId,
            ref: "User", // This means the ID will refer to Users 
            default: [] // On signup the user will have no followers
        }
    ],
    following: [ // following does the same thing as followers
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: [] 
        }
    ],
    profileImg: {
        type: String,
        default: ""
    },
    coverImg: {
        type: String,
        default: ""
    },
    bio: {
        type: String,
        default: ""
    },
    link: {
        type: String,
        default: ""
    },

    likedPosts: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Post",
            default: [],
        },
    ],

}, {timestamps:true});

//db will name the collection as users rathar than User - an implicit behaviour
const User = mongoose.model("User" , userSchema);

export default User