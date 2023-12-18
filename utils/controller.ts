import express, { NextFunction, Request, Response } from "express";

export default (controller: Function) => async (req: Request, res: Response, next: NextFunction) => {
    try {
        await controller(req, res);
    } catch (error) {
        return next(error);
    }
}