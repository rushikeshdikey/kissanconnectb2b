import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { prisma } from "@/lib/db";
import { UserRole } from "@prisma/client";

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
    error: "/login",
    newUser: "/register", // Redirect to registration after first login
  },
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code",
        },
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      // Allow sign in
      return true;
    },
    async jwt({ token, user, account, profile, trigger, session }) {
      // Initial sign in - fetch user data from database
      if (user) {
        const dbUser = await prisma.user.findUnique({
          where: { id: user.id },
          include: { Vendor: true, Supplier: true },
        });

        if (dbUser) {
          token.id = dbUser.id;
          token.role = dbUser.role;
          token.hasVendorProfile = !!dbUser.Vendor;
          token.hasSupplierProfile = !!dbUser.Supplier;
        } else {
          token.id = user.id;
          token.role = user.role || UserRole.VENDOR;
          token.hasVendorProfile = false;
          token.hasSupplierProfile = false;
        }
      }

      // Handle session updates (for immediate updates after registration)
      if (trigger === "update" && session) {
        if (session.hasVendorProfile !== undefined) {
          token.hasVendorProfile = session.hasVendorProfile;
        }
        if (session.hasSupplierProfile !== undefined) {
          token.hasSupplierProfile = session.hasSupplierProfile;
        }
        if (session.role) {
          token.role = session.role;
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as UserRole;
        session.user.hasVendorProfile = token.hasVendorProfile as boolean;
        session.user.hasSupplierProfile = token.hasSupplierProfile as boolean;
      }
      return session;
    },
    async redirect({ url, baseUrl }) {
      // After sign in, check if user has completed profile
      if (url.startsWith(baseUrl)) {
        return url;
      }
      // Default redirect to home
      return baseUrl;
    },
  },
  events: {
    async signIn({ user, account, profile, isNewUser }) {
      // Log sign in event
      console.log(`User signed in: ${user.email} (New user: ${isNewUser})`);
    },
    async createUser({ user }) {
      console.log(`New user created: ${user.email}`);
    },
  },
  debug: process.env.NODE_ENV === "development",
};
