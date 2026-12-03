
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";

export const { handlers, auth, signIn, signOut } = NextAuth({

  // =========================================
  // BSN — AUTHENTICATION CONFIGURATION
  // =========================================

  trustHost: true,

  secret: process.env.AUTH_SECRET,

  session: {
    strategy: "jwt",
    maxAge: 8 * 60 * 60,
  },

  pages: {
    signIn: "/login",
  },

  // =========================================
  // ADMIN AUTHENTICATION
  // =========================================

  providers: [
    Credentials({

      name: "BSN Administrator",

      credentials: {
        email: {
          label: "Email",
          type: "email",
        },

        password: {
          label: "Password",
          type: "password",
        },
      },

      async authorize(credentials) {

        const email = credentials?.email;
        const password = credentials?.password;

        const adminEmail = process.env.ADMIN_EMAIL;
        const adminHash = process.env.ADMIN_PASSWORD_HASH;

        // =====================================
        // CONFIGURATION DIAGNOSTIC
        // =====================================

        console.log("[BSN AUTH] Diagnostic:", {
          emailConfigured: Boolean(adminEmail),
          hashConfigured: Boolean(adminHash),
          secretConfigured: Boolean(process.env.AUTH_SECRET),
          hashLength: adminHash?.length ?? 0,
          hashFormatValid:
            /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/.test(
              adminHash ?? ""
            ),
        });

        // =====================================
        // VALIDATE CONFIGURATION
        // =====================================

        if (
          typeof email !== "string" ||
          typeof password !== "string" ||
          !adminEmail ||
          !adminHash
        ) {
          console.error(
            "[BSN AUTH] Missing credentials or configuration."
          );

          return null;
        }

        // =====================================
        // VERIFY EMAIL
        // =====================================

        const emailMatch =
          email.trim().toLowerCase() ===
          adminEmail.trim().toLowerCase();

        console.log(
          "[BSN AUTH] Email match:",
          emailMatch
        );

        if (!emailMatch) {
          return null;
        }

        // =====================================
        // VERIFY PASSWORD
        // =====================================

        let passwordMatch = false;

        try {

          passwordMatch = await bcrypt.compare(
            password,
            adminHash
          );

        } catch {

          console.error(
            "[BSN AUTH] Password verification failed."
          );

          return null;

        }

        console.log(
          "[BSN AUTH] Password match:",
          passwordMatch
        );

        if (!passwordMatch) {
          return null;
        }

        // =====================================
        // AUTHENTICATION SUCCESS
        // =====================================

        console.log(
          "[BSN AUTH] Authentication successful."
        );

        return {
          id: "bsn-admin",
          name: "BSN Administrator",
          email: adminEmail.trim(),
        };

      },

    }),
  ],

});
