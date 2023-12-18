import AppError from "../../interface/Error.js";

export default class ApiError extends Error {
    public errorCode: number;
    protected errorName: string;
    public statusCode: number;
    protected details: any;

    constructor(errorCode: number, errorName: string, errorMessage: string, statusCode: number, details?: any) {
        super(errorMessage);
        this.errorCode = errorCode;
        this.errorName = errorName;
        this.statusCode = statusCode;
        this.details = details || null
    }

    public toJSON(): AppError {
        return {
            code: this.errorCode,
            message: this.errorName
        }
    }
}