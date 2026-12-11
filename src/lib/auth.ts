import bcrypt from "bcryptjs";
import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { AuthProvider, Role } from "@/enums";
import { SESSION_MAX_AGE } from "@/constants";
import { loginSchema } from "@/validators";

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt", maxAge: SESSION_MAX_AGE },
  secret: process.env.NEXTAUTH_SECRET,
  pages: { signIn: "/login" },
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: { email: {}, password: {} },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;
        await connectDB();
        const user = await User.findOne({ email: parsed.data.email }).select("+password");
        if (!user || !user.password || user.isBlocked) return null;
        const matches = await bcrypt.compare(parsed.data.password, user.password);
        if (!matches) return null;
        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image || null,
          role: user.role as Role
        };
      }
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? ""
    })
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider !== "google") return true;
      const email = user.email?.toLowerCase();
      if (!email) return false;
      await connectDB();
      const existing = await User.findOne({ email });
      if (existing?.isBlocked) return false;
      if (!existing) {
        await User.create({
          name: user.name ?? email,
          email,
          image: user.image ?? "",
          provider: AuthProvider.GOOGLE
        });
      }
      return true;
    },
    async jwt({ token, user, account, trigger, session }) {
      if (user) {
        if (account?.provider === "google") {
          await connectDB();
          const record = await User.findOne({ email: user.email?.toLowerCase() });
          token.id = record?.id;
          token.role = (record?.role as Role) ?? Role.USER;
        } else {
          token.id = user.id;
          token.role = user.role ?? Role.USER;
        }
      }
      if (trigger === "update" && session) {
        token.name = session.name ?? token.name;
        token.picture = session.image ?? token.picture;
      }
      return token;
    },
    async session({ session, token }) {
      session.user.id = token.id ?? "";
      session.user.role = token.role ?? Role.USER;
      return session;
    }
  }
};
