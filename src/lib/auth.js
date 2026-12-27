import { betterAuth } from "better-auth/minimal";
import { APIError } from "better-auth/api";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";

const mongoClient = new MongoClient(process.env.MONGODB_URI, {
  serverSelectionTimeoutMS: 5000,
});

let connectPromise = null;

// Vercel reuses the module across requests. After a failed initial connection,
// the MongoDB driver keeps a closed topology on the cached client. Reconnect
// explicitly so later requests recover instead of throwing Topology is closed.
export async function ensureAuthDbConnection() {
  if (mongoClient.topology?.isConnected?.()) {
    return mongoClient;
  }

  if (!connectPromise) {
    connectPromise = mongoClient.connect().finally(() => {
      connectPromise = null;
    });
  }

  await connectPromise;
  return mongoClient;
}

const db = mongoClient.db();

export const authDb = db;

const googleClientId = process.env.GOOGLE_CLIENT_ID?.trim();
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();

export const auth = betterAuth({
  database: mongodbAdapter(db),

  emailAndPassword: {
    enabled: true,
  },

  // Google OAuth: new Google users receive the default customer role above.
  socialProviders: {
    google: {
      clientId: googleClientId,
      clientSecret: googleClientSecret,
      enabled: Boolean(googleClientId && googleClientSecret),
    },
  },

  // Server-controlled user role, active status, and contact fields
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "customer",
        input: false,
      },
      phone: {
        type: "string",
        required: false,
      },
      isActive: {
        type: "boolean",
        required: false,
        defaultValue: true,
        input: false,
      },
    },
  },

  databaseHooks: {
    session: {
      create: {
        before: async (session) => {
          const { ObjectId } = await import("mongodb");
          const userId = String(session.userId || "");
          if (ObjectId.isValid(userId)) {
            await ensureAuthDbConnection();
            const user = await db.collection("user").findOne(
              { _id: new ObjectId(userId) },
              { projection: { isActive: 1 } },
            );
            if (user?.isActive === false) {
              throw new APIError("FORBIDDEN", {
                message: "Your account has been deactivated. Contact an administrator.",
              });
            }
          }
          return { data: session };
        },
      },
    },
  },

  plugins: [
    jwt({
      jwt: {
        issuer: process.env.BETTER_AUTH_URL,
        audience: "wastewise-api",
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          role: user.role || "customer",
        }),
      },
    }),
  ],

  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,
});
