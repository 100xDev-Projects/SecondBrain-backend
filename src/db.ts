// mongoose.connect("mongodb+srv://venkateshsmsv1999:smsv1999@namastenodebackend.phsd7.mongodb.net/SecondBrain")

import mongoose, { model, Schema } from "mongoose";
mongoose.connect("mongodb+srv://venkateshsmsv1999:smsv1999@namastenodebackend.phsd7.mongodb.net/SecondBrain")

const UserSchema = new Schema({
    username: {
        type: String,
        unique: true
    },
    password: {
        type: String
    }
})

export const userModel = model("User", UserSchema)

const ContentSchema = new Schema({
    title: String,
    link: String,
    type: String,
    tags: [
        {
            type: mongoose.Types.ObjectId,
            ref: "Tag"
        }
    ],
    userId: {
        type: mongoose.Types.ObjectId,
        ref: "User",
        required: true
    }

})

export const contentModel = model("Content", ContentSchema)

const LinkSchema = new Schema({
    hash: String,
    userId: {
        type: mongoose.Types.ObjectId,
        ref: "User",
        required: true,
        unique: true
    }
})

export const linkModel = model("Links", LinkSchema)