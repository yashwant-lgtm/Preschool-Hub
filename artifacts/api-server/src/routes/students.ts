import { Router, type IRouter, type Request, type Response } from "express";
import bcrypt from "bcryptjs";
import { db, studentsTable, studentFamilyTable, usersTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth } from "../middleware/auth";

const router: IRouter = Router();

// GET /api/students — list all students
router.get("/students", requireAuth, async (_req: Request, res: Response) => {
  const students = await db
    .select()
    .from(studentsTable)
    .orderBy(studentsTable.createdAt);
  res.json(students);
});

// POST /api/students — create student
router.post("/students", requireAuth, async (req: Request, res: Response) => {
  const { firstName, lastName, dateOfBirth, photo, allergies, notes } = req.body as {
    firstName: string;
    lastName: string;
    dateOfBirth?: string;
    photo?: string;
    allergies?: string;
    notes?: string;
  };

  if (!firstName || !lastName) {
    res.status(400).json({ error: "firstName and lastName are required" });
    return;
  }

  const [student] = await db
    .insert(studentsTable)
    .values({
      firstName,
      lastName,
      name: `${firstName} ${lastName}`,
      dateOfBirth: dateOfBirth ?? null,
      photo: photo ?? null,
      allergies: allergies ?? null,
      notes: notes ?? null,
      status: "active",
    })
    .returning();

  res.status(201).json(student);
});

// GET /api/students/:id — get one student
router.get("/students/:id", requireAuth, async (req: Request, res: Response) => {
  const { id } = req.params;
  const [student] = await db
    .select()
    .from(studentsTable)
    .where(eq(studentsTable.id, id));

  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }

  res.json(student);
});

// PUT /api/students/:id — update student
router.put("/students/:id", requireAuth, async (req: Request, res: Response) => {
  const { id } = req.params;
  const { firstName, lastName, dateOfBirth, photo, allergies, notes } = req.body as {
    firstName?: string;
    lastName?: string;
    dateOfBirth?: string;
    photo?: string;
    allergies?: string;
    notes?: string;
  };

  const updates: Record<string, unknown> = {};
  if (firstName !== undefined) updates.firstName = firstName;
  if (lastName !== undefined) updates.lastName = lastName;
  if (firstName !== undefined || lastName !== undefined) {
    const [existing] = await db.select().from(studentsTable).where(eq(studentsTable.id, id));
    if (existing) {
      updates.name = `${firstName ?? existing.firstName ?? ""} ${lastName ?? existing.lastName ?? ""}`.trim();
    }
  }
  if (dateOfBirth !== undefined) updates.dateOfBirth = dateOfBirth;
  if (photo !== undefined) updates.photo = photo;
  if (allergies !== undefined) updates.allergies = allergies;
  if (notes !== undefined) updates.notes = notes;

  const [updated] = await db
    .update(studentsTable)
    .set(updates)
    .where(eq(studentsTable.id, id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Student not found" });
    return;
  }

  res.json(updated);
});

// POST /api/students/:id/archive — archive / unarchive
router.post("/students/:id/archive", requireAuth, async (req: Request, res: Response) => {
  const { id } = req.params;
  const [existing] = await db.select().from(studentsTable).where(eq(studentsTable.id, id));
  if (!existing) {
    res.status(404).json({ error: "Student not found" });
    return;
  }
  const newStatus = existing.status === "active" ? "archived" : "active";
  const [updated] = await db
    .update(studentsTable)
    .set({ status: newStatus })
    .where(eq(studentsTable.id, id))
    .returning();
  res.json(updated);
});

// DELETE /api/students/:id
router.delete("/students/:id", requireAuth, async (req: Request, res: Response) => {
  const { id } = req.params;
  await db.delete(studentsTable).where(eq(studentsTable.id, id));
  res.json({ status: "deleted" });
});

// GET /api/students/:id/family — get family members for a student
router.get("/students/:id/family", requireAuth, async (req: Request, res: Response) => {
  const { id } = req.params;
  const family = await db
    .select({
      userId: studentFamilyTable.userId,
      relationship: studentFamilyTable.relationship,
      name: usersTable.name,
      email: usersTable.email,
      firstName: usersTable.firstName,
      lastName: usersTable.lastName,
    })
    .from(studentFamilyTable)
    .innerJoin(usersTable, eq(studentFamilyTable.userId, usersTable.id))
    .where(eq(studentFamilyTable.studentId, id));

  res.json(family);
});

// POST /api/students/:id/family — create new family member + link to student
router.post("/students/:id/family", requireAuth, async (req: Request, res: Response) => {
  const { id } = req.params;
  const { firstName, lastName, email, relationship } = req.body as {
    firstName: string;
    lastName: string;
    email: string;
    relationship: string;
  };

  if (!firstName || !lastName || !email || !relationship) {
    res.status(400).json({ error: "firstName, lastName, email, and relationship are required" });
    return;
  }

  const [existing] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, email.toLowerCase()));

  if (existing) {
    res.status(409).json({ error: "A user with this email already exists. Use 'attach existing' instead." });
    return;
  }

  const tempPassword = "Welcome@123";
  const passwordHash = await bcrypt.hash(tempPassword, 10);

  const [newUser] = await db
    .insert(usersTable)
    .values({
      firstName,
      lastName,
      name: `${firstName} ${lastName}`,
      email: email.toLowerCase(),
      passwordHash,
      role: "parent",
      status: "active",
    })
    .returning();

  await db.insert(studentFamilyTable).values({
    studentId: id,
    userId: newUser.id,
    relationship,
  });

  res.status(201).json({
    userId: newUser.id,
    relationship,
    name: newUser.name,
    email: newUser.email,
    firstName: newUser.firstName,
    lastName: newUser.lastName,
  });
});

// POST /api/students/:id/family/attach — link an existing parent user
router.post("/students/:id/family/attach", requireAuth, async (req: Request, res: Response) => {
  const { id } = req.params;
  const { email, relationship } = req.body as { email: string; relationship: string };

  if (!email || !relationship) {
    res.status(400).json({ error: "email and relationship are required" });
    return;
  }

  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, email.toLowerCase()));

  if (!user) {
    res.status(404).json({ error: "No user found with that email" });
    return;
  }

  const [already] = await db
    .select()
    .from(studentFamilyTable)
    .where(and(eq(studentFamilyTable.studentId, id), eq(studentFamilyTable.userId, user.id)));

  if (already) {
    res.status(409).json({ error: "This person is already linked to the student" });
    return;
  }

  await db.insert(studentFamilyTable).values({
    studentId: id,
    userId: user.id,
    relationship,
  });

  res.status(201).json({
    userId: user.id,
    relationship,
    name: user.name,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
  });
});

// PUT /api/students/:id/family/:userId — update relationship
router.put("/students/:id/family/:userId", requireAuth, async (req: Request, res: Response) => {
  const { id, userId } = req.params;
  const { relationship } = req.body as { relationship: string };

  if (!relationship) {
    res.status(400).json({ error: "relationship is required" });
    return;
  }

  await db
    .update(studentFamilyTable)
    .set({ relationship })
    .where(and(eq(studentFamilyTable.studentId, id), eq(studentFamilyTable.userId, userId)));

  res.json({ status: "updated" });
});

// DELETE /api/students/:id/family/:userId — unlink family member
router.delete("/students/:id/family/:userId", requireAuth, async (req: Request, res: Response) => {
  const { id, userId } = req.params;
  await db
    .delete(studentFamilyTable)
    .where(and(eq(studentFamilyTable.studentId, id), eq(studentFamilyTable.userId, userId)));
  res.json({ status: "unlinked" });
});

export default router;
