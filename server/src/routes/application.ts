import { Router } from "express";
import { z } from "zod";
import { Application, SOURCES, STATUSES } from "../models/Application.js";
import { URLSearchParams } from "node:url";
import { isValidObjectId } from "mongoose";

const router = Router();

const createSchema = z.object({
    company: z.string().trim().min(1).max(100),
    role: z.string().trim().min(1).max(100),
    status: z
        .enum(STATUSES)
        .default("wishlist"),
    source: z
        .enum(SOURCES)
        .optional(),
    location: z.string().trim().optional(),
    salaryRange: z.string().trim().optional(),
    jobLink: z.url({ protocol: /^https?$/ }).optional(),
    // Only ISO strings ("2026-05-01" or "2026-05-01T10:00:00Z"). z.coerce.date() would
    // turn null or 0 into 1 Jan 1970 instead of rejecting them.
    appliedOn: z
        .union([z.iso.date(), z.iso.datetime({ offset: true })])
        .transform((s) => new Date(s))
        .optional(),
});

router.post("/", async (req, res) => {
    const result = createSchema.safeParse(req.body);
    if (!result.success) {
        return res.status(400).json({ error: z.prettifyError(result.error) });
    }

    const application = await Application.create({
        ...result.data,
        userId: res.locals.userId,
        statusHistory: [{ to: result.data.status }],
    });

    res.status(201).json(application);
});

router.get("/", async (_req, res) => {
    const applications = await Application.find({
        userId: res.locals.userId,
    }).sort({ createdAt: -1 });

    res.json(applications);
});

router.get("/:id", async (req, res) => {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
        return res.status(404).json({ error: "Application not found" });
    }

    const application = await Application.findOne({
        _id: id,
        userId: res.locals.userId,
    });
    if (!application) {
        return res.status(404).json({ error: "Application not found" });
    }

    res.json(application);
});

router.delete("/:id", async (req, res) => {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
        return res.status(404).json({ error: "Application not found" });
    }

    const application = await Application.findOneAndDelete({
        _id: id,
        userId: res.locals.userId,
    });
    if (!application) {
        return res.status(404).json({ error: "Application not found" });
    }

    res.status(204).end();
});

export default router;