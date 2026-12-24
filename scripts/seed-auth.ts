import fs from "node:fs";
import path from "node:path";

function loadEnv() {
  for (const file of [".env.local", ".env"]) {
    const fullPath = path.resolve(process.cwd(), file);
    if (!fs.existsSync(fullPath)) continue;
    for (const line of fs.readFileSync(fullPath, "utf8").split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const index = trimmed.indexOf("=");
      if (index === -1) continue;
      const key = trimmed.slice(0, index).trim();
      let value = trimmed.slice(index + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      if (process.env[key] === undefined) process.env[key] = value;
    }
  }
}

const ADMIN_EMAIL = "admin@bechedaw.com";

function adminPassword(): string {
  return process.env.ADMIN_PASSWORD?.trim() || "Admin@123";
}

const SEED_ACCOUNTS = [
  {
    name: "Bechedaw Admin",
    email: ADMIN_EMAIL,
    password: "", // resolved from ADMIN_PASSWORD at runtime
    role: "user" as const,
    phone: "01700000001",
    address: "Bechedaw HQ, Gulshan, Dhaka",
  },
  {
    name: "Ayesha Rahman",
    email: "buyer@bechedaw.com",
    password: "Buyer@123",
    role: "user" as const,
    phone: "01700000002",
    address: "House 12, Road 5, Dhanmondi, Dhaka",
  },
  {
    name: "Rafiq Hasan",
    email: "seller@bechedaw.com",
    password: "Seller@123",
    role: "seller" as const,
    phone: "01700000003",
    address: "Shop 14, Bashundhara City, Dhaka",
  },
  {
    name: "Farhana Akter",
    email: "seller2@bechedaw.com",
    password: "Seller@1234",
    role: "seller" as const,
    phone: "01700000004",
    address: "House 7, Nasirabad, Chattogram",
  },
  {
    name: "Tanvir Ahmed",
    email: "pending@bechedaw.com",
    password: "Pending@123",
    role: "seller" as const,
    phone: "01700000005",
    address: "Station Road, Sylhet",
  },
];

async function main() {
  loadEnv();
  const { getAuth } = await import("../src/lib/auth");
  const auth = await getAuth();
  const { MongoClient } = await import("mongodb");

  const client = new MongoClient(process.env.MONGODB_URI!);
  await client.connect();
  const db = client.db(process.env.MONGODB_DB ?? "bechedaw");

  for (const account of SEED_ACCOUNTS) {
    const existing = await db.collection("users").findOne({ email: account.email });
    if (existing) {
      console.log(`exists  ${account.email}`);
      continue;
    }
    try {
      const password = account.email === ADMIN_EMAIL ? adminPassword() : account.password;
      await auth.api.signUpEmail({
        body: {
          name: account.name,
          email: account.email,
          password,
          role: account.role,
          phone: account.phone,
          address: account.address,
        },
      });
      console.log(`created ${account.email}`);
    } catch (error: unknown) {
      const err = error as { body?: { message?: string }; message?: string };
      console.error(`failed  ${account.email}:`, err?.body?.message ?? err?.message ?? error);
    }
  }

  const users = await db
    .collection("users")
    .find({}, { projection: { email: 1, role: 1, sellerStatus: 1 } })
    .toArray();
  console.log(
    "users:",
    users
      .filter((u) => SEED_ACCOUNTS.some((a) => a.email === u.email))
      .map((u) => `${u.email} [${u.role}${u.sellerStatus ? `/${u.sellerStatus}` : ""}]`),
  );
  await client.close();
  console.log("Seed auth complete.");
  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
