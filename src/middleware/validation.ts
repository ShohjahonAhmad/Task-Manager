import { RequestHandler } from "express";
import z from 'zod';
import { ValidationError } from "./errors.js";
import * as schemas from './schemas.js'

export const validateParamId: RequestHandler = (req, res, next) => {
    const result = z.number().int().min(1).safeParse(parseInt(req.params.id));

    if(!result.success){
        return next(new ValidationError(result.error.issues));
    }

    next()
}

const validateBody = (schema: z.ZodType<any>):RequestHandler => (req, res, next) => {
    const result = schema.safeParse(req.body);

    if(!result.success){
        return next(new ValidationError(result.error.issues));
    }

    
    next()
}

const validateParam = (schema: z.ZodType<any>): RequestHandler => (req, res, next) => {
    const result = schema.safeParse(req.query);

    if(!result.success){
        return next(new ValidationError(result.error.issues));
    }

    req.query = result.data;
    next()
}

export const CreateUser = validateBody(schemas.CreateUser);
export const UpdateUser = validateBody(schemas.UpdateUser);
export const Login = validateBody(schemas.Login);
export const ResendEmail = validateBody(schemas.ResendEmail);
export const CreateTask = validateBody(schemas.CreateTask);
export const UpdateTask = validateBody(schemas.UpdateTask);
export const TaskParams = validateParam(schemas.TaskQuerySchema);