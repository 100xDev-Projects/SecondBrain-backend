import express from "express";
import mongoose from "mongoose"
import jwt from "jsonwebtoken"
import { userModel, contentModel } from "./db.js";
import { userMiddleWare } from "./middleware.js";
import { JWT_PASSWORD } from "./config.js";

const app = express();
app.use(express.json())


app.post("/api/v1/signup", async (req, res) => {
    // TODO : Zod validation and hash the password using jwt
    const username = req.body.username
    const password = req.body.password

    try {
        await userModel.create({
            username: username,
            password: password
        })

        res.json({
            message: "USer signed Up"
        })
    } catch (error) {
        res.status(411).json({
            message: "User already exists"
        })
    }


})

app.post("/api/v1/signin", async (req, res) => {
    const username = req.body.username;
    const password = req.body.password;

    const existingUser = await userModel.findOne({
        username,
        password
    })

    if (existingUser) {
        const token = jwt.sign({
            id: existingUser._id,
        }, JWT_PASSWORD)
        return res.json({
            token
        })
    } else {
        res.status(403).json({
            message: "Incorrect credentials"
        })
    }

})

app.post("/api/v1/content", userMiddleWare, async (req, res) => {
    const link = req.body.link;
    const type = req.body.type;
    const title = req.body.title;
    await contentModel.create({
        link,
        type,
        title,
        //@ts-ignore
        userId: req.userId,
        tags: []
    })
    return res.json({
        message: "Content added"
    })
})

app.get("/api/v1/content", userMiddleWare, async (req, res) => {
    //@ts-ignore
    const userId = req.userId;
    const content = await contentModel.find({
        userId: userId
    }).populate("userId", "username")
    res.json({
        content
    })
})

app.delete("/api/v1/content", userMiddleWare, async (req, res) => {
    const contentId = req.body.contentId;

    await contentModel.deleteOne({
        contentId,
        //@ts-ignore
        userId: req.userId
    })

    res.json({
        message:"Deleted"
    })
})

app.post("/api/v1/brain/share", (req, res) => {

})

app.get("/api/v1/brain/:shareLink", (req, res) => {

})

app.listen(3000)