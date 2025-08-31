import { RequestHandler } from "express";

const notFoundHandler: RequestHandler = (req, res) => {
    res.status(404).json({error: "Route not found. Please check the url endpoint"});
}

export default notFoundHandler;