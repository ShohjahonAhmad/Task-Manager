import { RequestHandler } from "express";
import sendEmail from "../utility/sendEmail.js";
import prisma from "../prisma.js";

export const sendMail: RequestHandler = async (req, res, next) => {
    const to = req.body.to;
    await sendEmail(to, "Salomaleykum", new Date());
    res.json({ message: "Email sent successfully" });
} 