import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { MongoClient } from "mongodb";

const mongoUri = process.env.MONGODB_URI;
if (!mongoUri) {
  throw new Error("MONGODB_URI is required for BetterAuth");
}

const client = new MongoClient(mongoUri);
const db = client.db(process.env.MONGODB_DB ?? "bechedaw");

const adminEmails = (process.env.ADMIN_EMAILS ?? "")
  .split(",")
  .map((email) => email.trim().toLowerCase())
  .filter(Boolean);

const baseURL = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";

export const auth = betterAuth({
  baseURL,
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: [baseURL],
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

export type SessionUser = typeof auth.$Infer.Session.user;
