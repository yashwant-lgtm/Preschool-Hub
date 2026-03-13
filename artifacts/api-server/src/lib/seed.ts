import bcrypt from "bcryptjs";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

export async function seedDefaultAdmin() {
  const ADMIN_EMAIL = "admin@totsandteddies.com";
  const ADMIN_PASSWORD = "Admin@123";

  const existing = await db
    .select({ id: usersTable.id })
    .from(usersTable)
    .where(eq(usersTable.email, ADMIN_EMAIL));

  if (existing.length > 0) {
    console.log("Default admin already exists, skipping seed.");
    return;
  }

  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);

  await db.insert(usersTable).values({
    firstName: "Super",
    lastName: "Admin",
    name: "Super Admin",
    email: ADMIN_EMAIL,
    passwordHash,
    role: "super_admin",
    status: "active",
  });

  console.log("✅ Default super admin seeded:");
  console.log(`   Email:    ${ADMIN_EMAIL}`);
  console.log(`   Password: ${ADMIN_PASSWORD}`);
  console.log(`   Role:     super_admin`);
}
