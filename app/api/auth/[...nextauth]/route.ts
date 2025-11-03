import NextAuth, { DefaultSession, DefaultUser } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

// Extend NextAuth types
declare module "next-auth" {
  interface User extends DefaultUser {
    id: string;
    role: string;
    permissions?: string[]; // Add permissions as an optional array
    location?: any | null; // Add location if available
  }

  interface Session {
    user: {
      id: string;
      role: string;
      permissions?: string[]; // Add permissions to session
      location?: any | null; // Add location if available
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: string;
    permissions?: string[]; // Add permissions to JWT
  }
}

const prisma = new PrismaClient();

const handler = NextAuth({
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        try {
          const user = await prisma.user.findUnique({
            where: { username: credentials.email },
            include: { role: true,location:true }, // Include the role relation to access permissions
          });

          if (!user || !user.role) {
            return null;
          }

          // Type guard for password
          if (!user.password) {
            return null;
          }

          // Primary check: Try bcrypt comparison
          const isPasswordValidBcrypt = await bcrypt.compare(credentials.password, user.password);

          if (isPasswordValidBcrypt) {
            return {
              id: user.id,
              email: user.email,
              name: user.username,
              role: user.role.name || "default", // Use role name
              permissions: user.role.permissions as string[] || [], // Cast permissions as string array
              location: user.location?.name || null, // Ensure location is a string or null
            };
          }

          // Fallback check: Plain text comparison
          if (credentials.password === user.password) {
            console.warn(`[v0] Plain text password match for user ${user.email}. Migrate to hashed password ASAP.`);
            return {
              id: user.id,
              email: user.email,
              name: user.username,
              role: user.role.name || "default",
              permissions: user.role.permissions as string[] || [],
              location: user.location?.name || null, // Include location if available
            };
          }

          // Password invalid (neither bcrypt nor plain text match)
          return null;
        } catch (error) {
          console.error("[v0] Auth error:", error);
          return null;
        } finally {
          await prisma.$disconnect();
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.permissions = user.permissions; // Include permissions in JWT
        token.location = user.location; // Include location in JWT if available 
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.permissions = token.permissions; // Include permissions in session
        session.user.location = token.location; // Include location in session if available
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
});

export { handler as GET, handler as POST };