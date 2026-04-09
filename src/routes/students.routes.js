const express = require("express");
const { z } = require("zod");

const Student = require("../models/Student");
const { requireAuth } = require("../middleware/auth");
const { validate } = require("../lib/validate");

const router = express.Router();

router.use(requireAuth);

router.get("/", async (req, res, next) => {
  try {
    const q = (req.query.q || "").toString().trim();
    const filter = q
      ? {
          $or: [
            { fullName: { $regex: q, $options: "i" } },
            { studentId: { $regex: q, $options: "i" } },
            { email: { $regex: q, $options: "i" } },
          ],
        }
      : {};

    const students = await Student.find(filter).sort({ createdAt: -1 }).limit(200);
    res.json(students);
  } catch (err) {
    next(err);
  }
});

const createSchema = z.object({
  body: z.object({
    studentId: z.string().min(1).max(40),
    fullName: z.string().min(2).max(120),
    email: z.string().email().max(254),
    phone: z.string().max(30).optional().or(z.literal("")),
    department: z.string().max(80).optional().or(z.literal("")),
    year: z.coerce.number().int().min(1).max(8).optional(),
  }),
});

router.post("/", validate(createSchema), async (req, res, next) => {
  try {
    const body = req.validated.body;
    const student = await Student.create({
      ...body,
      email: body.email.toLowerCase(),
      createdBy: req.user.sub,
    });
    res.status(201).json(student);
  } catch (err) {
    if (err && err.code === 11000) {
      return res.status(409).json({ message: "Duplicate studentId (or unique field)" });
    }
    next(err);
  }
});

const idSchema = z.object({
  params: z.object({
    id: z.string().min(1),
  }),
});

router.get("/:id", validate(idSchema), async (req, res, next) => {
  try {
    const { id } = req.validated.params;
    const student = await Student.findById(id);
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json(student);
  } catch (err) {
    next(err);
  }
});

const updateSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    studentId: z.string().min(1).max(40).optional(),
    fullName: z.string().min(2).max(120).optional(),
    email: z.string().email().max(254).optional(),
    phone: z.string().max(30).optional().or(z.literal("")),
    department: z.string().max(80).optional().or(z.literal("")),
    year: z.coerce.number().int().min(1).max(8).optional(),
  }),
});

router.put("/:id", validate(updateSchema), async (req, res, next) => {
  try {
    const { id } = req.validated.params;
    const update = { ...req.validated.body };
    if (update.email) update.email = update.email.toLowerCase();

    const student = await Student.findByIdAndUpdate(id, update, { new: true, runValidators: true });
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json(student);
  } catch (err) {
    if (err && err.code === 11000) {
      return res.status(409).json({ message: "Duplicate studentId (or unique field)" });
    }
    next(err);
  }
});

router.delete("/:id", validate(idSchema), async (req, res, next) => {
  try {
    const { id } = req.validated.params;
    const student = await Student.findByIdAndDelete(id);
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
