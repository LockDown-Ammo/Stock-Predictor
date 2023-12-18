import { NextFunction, Request, Response } from 'express';
import ApiError from '../src/classes/base/ApiError.js'
import AppError from '../src/interface/Error.js';

const apiErrorHandler = (error: any, req: Request, res: Response, next: NextFunction) => {
    res.setHeader('Content-Type', 'application/json');
    if (Array.isArray(error)) {
        res.status(200)
        const err = {
            status: error.map((e: any) => e.toJSON() ?? { code: 500, message: "Internal Server Error" })
        };
        res.send(JSON.stringify(err));
        return;
    }
    if (error instanceof ApiError) {
        res.status(error.statusCode)
        res.send(JSON.stringify(error.toJSON()));
        return;
    }
    const err: AppError = {
        code: 500,
        message: "Internal Server Error"
    }
    console.log(error)
    res.status(500)
    res.send(JSON.stringify(err))
    return;
};

export default apiErrorHandler;