import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { MongoClient } from "mongodb";

function createAuthInstance() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    throw new Error("MONGODB_URI is required for BetterAuth");
  }

  const client = new MongoClient(mongoUri, {
    serverSelectionTimeoutMS: 10_000,
    connectTimeoutMS: 10_000,
    maxPoolSize: 10,
  });
  const db = client.db(process.env.MONGODB_DB ?? "bechedaw");

  const adminEmails = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);

  const baseURL = (process.env.BETTER_AUTH_URL ?? "http://localhost:3000").replace(
    /\/$/,
    "",
  );

  const trustedOrigins = Array.from(
    new Set(
      [
        baseURL,
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        process.env.NEXT_PUBLIC_APP_URL,
        process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
      ].filter((origin): origin is string => Boolean(origin)),
    ),
  );

  const auth = betterAuth({
    baseURL,
    secret: process.env.BETTER_AUTH_SECRET,
    trustedOrigins,
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 6,
    },
    user: {
      additionalFields: {
        role: {
          type: "string",
          required: false,
          defaultValue: "user",
          input: true,
        },
        sellerStatus: {
          type: "string",
          required: false,
          input: true,
        },
        phone: { type: "string", required: false, input: true },
        address: { type: "string", required: false, input: true },
        profileImage: { type: "string", required: false, input: true },
        businessName: { type: "string", required: false, input: true },
        businessDescription: { type: "string", required: false, input: true },
        isBanned: {
          type: "boolean",
          required: false,
          defaultValue: false,
          input: false,
        },
        isSuspended: {
          type: "boolean",
          required: false,
          defaultValue: false,
          input: false,
        },
        wishlist: {
          type: "string[]",
          required: false,
          defaultValue: [],
          input: false,
        },
      },
    },
    databaseHooks: {
      user: {
        create: {
          before: async (user) => {
            const email = String(user.email ?? "").toLowerCase();
            const requestedRole = (user as Record<string, unknown>).role;
            let role: "admin" | "user" | "seller" =
              requestedRole === "seller" ? "seller" : "user";
            let sellerStatus: "pending" | "approved" | undefined =
              role === "seller" ? "pending" : undefined;

            if (adminEmails.includes(email)) {
              role = "admin";
              sellerStatus = "approved";
            }

            const profileImage = String(
              (user as Record<string, unknown>).profileImage ?? user.image ?? "",
            );

            return {
              data: {
                ...user,
                role,
                sellerStatus,
                isBanned: false,
                isSuspended: false,
                wishlist: [],
                profileImage,
                ...(profileImage ? { image: profileImage } : {}),
              },
            };
          },
        },
      },
    },
    plugins: [
      jwt({
        jwt: {
          issuer: baseURL,
          audience: baseURL,
          expirationTime: "1h",
        },
      }),
    ],
    database: mongodbAdapter(db, {
      client,
      usePlural: true,
    }),
  });

  return { auth, client, db };
}

export type Auth = ReturnType<typeof createAuthInstance>["auth"];
type AuthInstance = ReturnType<typeof createAuthInstance>;

let cached: AuthInstance | null = null;
let pending: Promise<Auth> | null = null;

async function connectFresh(): Promise<Auth> {
  const current = cached ?? (cached = createAuthInstance());
  try {
    await current.client.connect();
    await current.db.command({ ping: 1 });
    return current.auth;
  } catch (error) {
    if (cached === current) cached = null;
    try {
      await current.client.close();
    } catch {
      // Best effort cleanup of the failed client.
    }
    throw error;
  }
}

// Serverless instances stay warm between requests. If Atlas is briefly
// unreachable, the MongoDB topology can close permanently; rebuild the client
// and retry once so auth recovers without needing a redeploy.
export async function getAuth(): Promise<Auth> {
  if (!pending) {
    pending = (async () => {
      try {
        return await connectFresh();
      } catch {
        cached = null;
        return await connectFresh();
      }
    })().finally(() => {
      pending = null;
    });
  }
  return pending;
}
