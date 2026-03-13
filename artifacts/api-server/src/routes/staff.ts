import bcrypt from "bcryptjs";
import { and, eq, inArray, or } from "drizzle-orm";
import { Router, type IRouter, type Request, type Response } from "express";

import { db, usersTable } from "@workspace/db";

const router: IRouter = Router();

const STAFF_ROLES = ["super_admin", "admin", "teacher"] as const;

function safeUser(u: typeof usersTable.$inferSelect) {
  return {
    id: u.id,
    firstName: u.firstName,
    lastName: u.lastName,
    name: u.name,
    email: u.email,
    role: u.role,
    status: u.status,
    createdAt: u.createdAt,
  };
}

// GET /api/staff
router.get("/staff", async (req: Request, res: Response) => {
  const { status, q } = req.query as { status?: string; q?: string };

  const rows = await db
    .select()
    .from(usersTable)
    .where(
      and(
        inArray(usersTable.role, [...STAFF_ROLES]),
        status === "active"
          ? eq(usersTable.status, "active")
          : status === "archived"
          ? eq(usersTable.status, "archived")
          : undefined
      )
    )
    .orderBy(usersTable.createdAt);

  let results = rows.map(safeUser);

  if (q?.trim()) {
    const q2 = q.trim().toLowerCase();
    results = results.filter(
      (u) =>
        u.name.toLowerCase().includes(q2) ||
        u.email.toLowerCase().includes(q2)
    );
  }

  res.json(results);
});

// POST /api/staff
router.post("/staff", async (req: Request, res: Response) => {
  const {
    firstName,
    lastName,
    email,
    role,
    password,
  } = req.body as {
    firstName: string;
    lastName: string;
    email: string;
    role: string;
    password?: string;
  };

  if (!firstName?.trim() || !lastName?.trim()) {
    res.status(400).json({ error: "First name and last name are required" });
    return;
  }
  if (!email?.trim()) {
    res.status(400).json({ error: "Email is required" });
    return;
  }
  if (!STAFF_ROLES.includes(role as any)) {
    res.status(400).json({ error: "Invalid role" });
    return;
  }

  const existing = await db
    .select({ id: usersTable.id })
    .from(usersTable)
    .where(eq(usersTable.email, email.trim().toLowerCase()));

  if (existing.length > 0) {
    res.status(400).json({ error: "A user with this email already exists" });
    return;
  }

  const tempPassword = password?.trim() || "Welcome@123";
  const passwordHash = await bcrypt.hash(tempPassword, 10);
  const fullName = `${firstName.trim()} ${lastName.trim()}`;

  const [user] = await db
    .insert(usersTable)
    .values({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      name: fullName,
      email: email.trim().toLowerCase(),
      passwordHash,
      role: role as "super_admin" | "admin" | "teacher",
      status: "active",
    })
    .returning();

  res.status(201).json({ ...safeUser(user), tempPassword });
});

// GET /api/staff/:id
router.get("/staff/:id", async (req: Request, res: Response) => {
  const [user] = await db
    .select()
    .from(usersTable)
    .where(
      and(
        eq(usersTable.id, req.params.id),
        inArray(usersTable.role, [...STAFF_ROLES])
      )
    );

  if (!user) {
    res.status(404).json({ error: "Staff not found" });
    return;
  }

  res.json(safeUser(user));
});

// PUT /api/staff/:id
router.put("/staff/:id", async (req: Request, res: Response) => {
  const { firstName, lastName, email, role, password } = req.body as {
    firstName: string;
    lastName: string;
    email: string;
    role: string;
    password?: string;
  };

  if (!firstName?.trim() || !lastName?.trim()) {
    res.status(400).json({ error: "First name and last name are required" });
    return;
  }
  if (!email?.trim()) {
    res.status(400).json({ error: "Email is required" });
    return;
  }
  if (!STAFF_ROLES.includes(role as any)) {
    res.status(400).json({ error: "Invalid role" });
    return;
  }

  const updateData: Partial<typeof usersTable.$inferInsert> = {
    firstName: firstName.trim(),
    lastName: lastName.trim(),
    name: `${firstName.trim()} ${lastName.trim()}`,
    email: email.trim().toLowerCase(),
    role: role as "super_admin" | "admin" | "teacher",
  };

  if (password?.trim()) {
    updateData.passwordHash = await bcrypt.hash(password.trim(), 10);
  }

  const [updated] = await db
    .update(usersTable)
    .set(updateData)
    .where(eq(usersTable.id, req.params.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Staff not found" });
    return;
  }

  res.json(safeUser(updated));
});

// POST /api/staff/:id/archive
router.post("/staff/:id/archive", async (req: Request, res: Response) => {
  const { status } = req.body as { status: "active" | "archived" };
  const [updated] = await db
    .update(usersTable)
    .set({ status })
    .where(eq(usersTable.id, req.params.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Staff not found" });
    return;
  }
  res.json(safeUser(updated));
});

// DELETE /api/staff/:id
router.delete("/staff/:id", async (req: Request, res: Response) => {
  await db.delete(usersTable).where(eq(usersTable.id, req.params.id));
  res.json({ status: "ok" });
});

export default router;
