
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,

  secret: process.env.AUTH_SECRET,

  session: {
    strategy: "jwt",
    maxAge: 8 * 60 * 60,
  },

  pages: {
    signIn: "/login",
  },

  providers: [
    Credentials({
      name: "BSN Admin",

      credentials: {
        email: { type: "email" },
        password: { type: "password" },
      },

      async authorize(credentials) {
        const email = credentials?.email;
        const password = credentials?.password;

        const adminEmail = process.env.ADMIN_EMAIL;
        const adminHash = process.env.ADMIN_PASSWORD_HASH;

        if (
          typeof email !== "string" ||
          typeof password !== "string" ||
          !adminEmail ||
          !adminHash
        ) {
          return null;
        }

        if (
          email.trim().toLowerCase() !==
          adminEmail.trim().toLowerCase()
        ) {
          return null;
        }

        const valid = await bcrypt.compare(password, adminHash);

        if (!valid) {
          return null;
        }

        return {
          id: "bsn-admin",
          name: "BSN Administrator",
          email: adminEmail,
        };
      },
    }),
  ],
});
