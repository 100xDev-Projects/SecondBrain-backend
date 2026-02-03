// declare global {
//     namespace Express {
//         export interface Request {
//             userId?: string;
//         }
//     }
// }

import express from "express";
import mongoose from "mongoose"
import jwt from "jsonwebtoken"
import { userModel, contentModel, linkModel } from "./db.js";
import { userMiddleWare } from "./middleware.js";
import { JWT_PASSWORD } from "./config.js";
import { random } from "./utils.js";
import cors from "cors"

const app = express();
app.use(express.json())
app.use(cors())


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
            message: "User signed Up"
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
    try {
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
    } catch (error) {
        res.status(411).json({
            message: "Error adding content"
        })
    }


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
        _id: contentId,
        //@ts-ignore
        userId: req.userId
    })

    res.json({
        message: "Deleted"
    })
})

app.post("/api/v1/brain/share", userMiddleWare, async (req, res) => {
    const share = req.body.share;
    if (share) {
        const existingLink = await linkModel.findOne({
            //@ts-ignore
            userId: req.userId
        })
        if (existingLink) {
            return res.json({
                message: existingLink.hash
            })
        }
        const hash = random(10)
        await linkModel.create({
            //@ts-ignore
            userId: req.userId,
            hash
        })
        return res.json({
            message: hash
        })
    } else {
        await linkModel.deleteOne({
            //@ts-ignore
            userId: req.userId
        })
        res.json({
            message: "Removed Link"
        })
        return
    }


})

app.get("/api/v1/brain/:shareLink", async (req, res) => {
    const hash = req.params.shareLink;

    const link = await linkModel.findOne({
        hash
    })

    if (!link) {
        res.status(411).json({
            message: "Sorry incorrect input"
        })
        return
    }

    const content = await contentModel.find({
        userId: link?.userId
    })

    const user = await userModel.findOne({
        _id: link.userId
    })

    if (!user) {
        res.status(411).json({
            message: "user not found, error should ideally not happen"
        })
        return;
    }

    res.json({
        username: user.username,
        content: content
    })
})

app.listen(3000)