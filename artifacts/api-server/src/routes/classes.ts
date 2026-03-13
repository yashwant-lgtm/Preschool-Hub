import { and, eq, sql } from "drizzle-orm";
import { Router, type IRouter, type Request, type Response } from "express";

import {
  classStudentsTable,
  classTeachersTable,
  classesTable,
  db,
  studentsTable,
  usersTable,
} from "@workspace/db";

const router: IRouter = Router();

// Middleware: require auth token
async function requireAuth(req: Request, res: Response, next: () => void) {
  const token = req.headers.authorization?.replace("Bearer ", "");
  if (!token) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.authToken, token));
  if (!user) {
    res.status(401).json({ error: "Invalid token" });
    return;
  }
  (req as any).user = user;
  next();
}

// GET /api/teachers
router.get("/teachers", async (_req: Request, res: Response) => {
  const teachers = await db
    .select({ id: usersTable.id, name: usersTable.name, email: usersTable.email, role: usersTable.role })
    .from(usersTable)
    .where(eq(usersTable.role, "teacher"));
  res.json(teachers);
});

// GET /api/classes
router.get("/classes", async (req: Request, res: Response) => {
  const { status } = req.query as { status?: string };

  const rows = await db
    .select({
      id: classesTable.id,
      name: classesTable.name,
      grade: classesTable.grade,
      status: classesTable.status,
    })
    .from(classesTable)
    .where(
      status === "active"
        ? eq(classesTable.status, "active")
        : status === "archived"
        ? eq(classesTable.status, "archived")
        : undefined
    );

  // Get counts in parallel
  const results = await Promise.all(
    rows.map(async (cls) => {
      const [{ count: studentCount }] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(classStudentsTable)
        .where(eq(classStudentsTable.classId, cls.id));

      const [{ count: teacherCount }] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(classTeachersTable)
        .where(eq(classTeachersTable.classId, cls.id));

      return { ...cls, studentCount, teacherCount };
    })
  );

  res.json(results);
});

// POST /api/classes
router.post("/classes", async (req: Request, res: Response) => {
  const { name, grade, description, teacherIds, status } = req.body as {
    name: string;
    grade: string;
    description?: string;
    teacherIds?: string[];
    status?: "active" | "archived";
  };

  if (!name?.trim() || !grade?.trim()) {
    res.status(400).json({ error: "name and grade are required" });
    return;
  }

  const [cls] = await db
    .insert(classesTable)
    .values({ name: name.trim(), grade, description: description?.trim(), status: status ?? "active" })
    .returning();

  if (teacherIds && teacherIds.length > 0) {
    await db.insert(classTeachersTable).values(
      teacherIds.map((tid) => ({ classId: cls.id, teacherId: tid }))
    );
  }

  const detail = await getClassDetail(cls.id);
  res.status(201).json(detail);
});

// GET /api/classes/:id
router.get("/classes/:id", async (req: Request, res: Response) => {
  const detail = await getClassDetail(req.params.id);
  if (!detail) {
    res.status(404).json({ error: "Class not found" });
    return;
  }
  res.json(detail);
});

// PUT /api/classes/:id
router.put("/classes/:id", async (req: Request, res: Response) => {
  const { name, grade, description, teacherIds, status } = req.body as {
    name: string;
    grade: string;
    description?: string;
    teacherIds?: string[];
    status?: "active" | "archived";
  };

  if (!name?.trim() || !grade?.trim()) {
    res.status(400).json({ error: "name and grade are required" });
    return;
  }

  const [updated] = await db
    .update(classesTable)
    .set({ name: name.trim(), grade, description: description?.trim(), status: status ?? "active", updatedAt: new Date() })
    .where(eq(classesTable.id, req.params.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Class not found" });
    return;
  }

  if (teacherIds !== undefined) {
    await db.delete(classTeachersTable).where(eq(classTeachersTable.classId, req.params.id));
    if (teacherIds.length > 0) {
      await db.insert(classTeachersTable).values(
        teacherIds.map((tid) => ({ classId: req.params.id, teacherId: tid }))
      );
    }
  }

  const detail = await getClassDetail(req.params.id);
  res.json(detail);
});

// DELETE /api/classes/:id
router.delete("/classes/:id", async (req: Request, res: Response) => {
  await db.delete(classesTable).where(eq(classesTable.id, req.params.id));
  res.json({ status: "ok" });
});

// POST /api/classes/:id/archive
router.post("/classes/:id/archive", async (req: Request, res: Response) => {
  const { status } = req.body as { status: "active" | "archived" };
  await db
    .update(classesTable)
    .set({ status, updatedAt: new Date() })
    .where(eq(classesTable.id, req.params.id));
  const detail = await getClassDetail(req.params.id);
  res.json(detail);
});

// POST /api/classes/:id/teachers
router.post("/classes/:id/teachers", async (req: Request, res: Response) => {
  const { teacherId } = req.body as { teacherId: string };
  await db
    .insert(classTeachersTable)
    .values({ classId: req.params.id, teacherId })
    .onConflictDoNothing();
  res.json({ status: "ok" });
});

// DELETE /api/classes/:id/teachers/:teacherId
router.delete("/classes/:id/teachers/:teacherId", async (req: Request, res: Response) => {
  await db
    .delete(classTeachersTable)
    .where(
      and(
        eq(classTeachersTable.classId, req.params.id),
        eq(classTeachersTable.teacherId, req.params.teacherId)
      )
    );
  res.json({ status: "ok" });
});

// GET /api/students
router.get("/students", async (_req: Request, res: Response) => {
  const students = await db.select().from(studentsTable).orderBy(studentsTable.name);
  res.json(students);
});

// POST /api/students
router.post("/students", async (req: Request, res: Response) => {
  const { name, dateOfBirth, notes } = req.body as {
    name: string;
    dateOfBirth?: string;
    notes?: string;
  };
  if (!name?.trim()) {
    res.status(400).json({ error: "name is required" });
    return;
  }
  const [student] = await db
    .insert(studentsTable)
    .values({ name: name.trim(), dateOfBirth, notes })
    .returning();
  res.status(201).json(student);
});

// POST /api/classes/:id/students
router.post("/classes/:id/students", async (req: Request, res: Response) => {
  const { studentId } = req.body as { studentId: string };
  await db
    .insert(classStudentsTable)
    .values({ classId: req.params.id, studentId })
    .onConflictDoNothing();
  res.json({ status: "ok" });
});

// DELETE /api/classes/:id/students/:studentId
router.delete("/classes/:id/students/:studentId", async (req: Request, res: Response) => {
  await db
    .delete(classStudentsTable)
    .where(
      and(
        eq(classStudentsTable.classId, req.params.id),
        eq(classStudentsTable.studentId, req.params.studentId)
      )
    );
  res.json({ status: "ok" });
});

// Helper: get full class detail
async function getClassDetail(classId: string) {
  const [cls] = await db
    .select()
    .from(classesTable)
    .where(eq(classesTable.id, classId));
  if (!cls) return null;

  const teachers = await db
    .select({ id: usersTable.id, name: usersTable.name, email: usersTable.email, role: usersTable.role })
    .from(classTeachersTable)
    .innerJoin(usersTable, eq(classTeachersTable.teacherId, usersTable.id))
    .where(eq(classTeachersTable.classId, classId));

  const students = await db
    .select({ id: studentsTable.id, name: studentsTable.name, dateOfBirth: studentsTable.dateOfBirth, notes: studentsTable.notes })
    .from(classStudentsTable)
    .innerJoin(studentsTable, eq(classStudentsTable.studentId, studentsTable.id))
    .where(eq(classStudentsTable.classId, classId));

  return { ...cls, teachers, students };
}

export default router;
