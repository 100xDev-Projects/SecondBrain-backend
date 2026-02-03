import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken"
import { JWT_PASSWORD } from "./config.js";


export const userMiddleWare = (req: Request, res: Response, next: NextFunction) => {
    const header = req.headers["authorization"];
    const decoded = jwt.verify(header as string, JWT_PASSWORD)
    if (decoded) {
        // @ts-ignore
        req.userId = (decoded as JwtPayload).id
        next()
    } else {
        res.status(403).json({
            message: "Not logged in"
        })
    }
}