export class ValidationError extends Error {
    validationErrors;
    constructor(validationErrors) {
        super("Validation Errors");
        this.validationErrors = validationErrors;
        this.name = this.constructor.name;
    }
}
const errorHandler = (err, req, res, next) => {
    console.log("Error code:", err.code);
    console.log("Error: ", err);
    console.log("Error message: ", err.message);
    if (err instanceof ValidationError) {
        return res.status(400).json({ errors: err.validationErrors });
    }
    if (typeof err.message === 'string' && err.message === 'email error') {
        return res.status(500).json({ error: "Failed to send verification email. Try again later" });
    }
    if (err?.code === 'P2025' || err?.message === '404') {
        return res.status(404).json({ error: "Resource not found" });
    }
    res.status(500).json({ error: "Server error" });
};
export default errorHandler;
