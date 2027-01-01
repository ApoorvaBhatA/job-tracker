import type { ErrorRequestHandler } from "express";
import mongoose from "mongoose";

export const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
    // A response already started: we can't send another one, let Express close it.
    if (res.headersSent) {
        return next(err);
    }

    console.error(err);

    // Errors that already carry a client-error status (e.g. malformed JSON from express.json()).
    if (typeof err.status === "number" && err.status >= 400 && err.status < 500) {
        return res.status(err.status).json({ error: err.message });
    }

    // Mongoose schema validation failed.
    if (err instanceof mongoose.Error.ValidationError) {
        return res.status(400).json({ error: err.message });
    }

    // A value couldn't be converted to the schema type (e.g. an invalid ObjectId).
    if (err instanceof mongoose.Error.CastError) {
        return res.status(400).json({ error: `Invalid ${err.path}` });
    }

    // Unique index violation (e.g. duplicate email). Don't echo Mongo's raw message.
    if (err?.code === 11000) {
        return res.status(409).json({ error: "Already exists" });
    }

    res.status(500).json({ error: "Something went wrong" });
};
