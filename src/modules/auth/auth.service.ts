import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { eq } from "drizzle-orm";
import { db } from "../../db/clients";
import { users } from "../../db/schema/users";

const { JWT_SECRET } = process.env;
const TOKEN_TTL = "7d";

if (!JWT_SECRET) {
  console.warn("JWT_SECRET is not set; JWT issuance will fail.");
}

type AuthTokenPayload = {
  userId: string;
  email: string;
};

export type RegisterInput = {
  email: string;
  password: string;
  fullName: string;
};

export type LoginInput = {
  email: string;
  password: string;
};

export class AuthService {
  private signToken(payload: AuthTokenPayload) {
    if (!JWT_SECRET) {
      throw new Error("JWT_SECRET is missing");
    }
    return jwt.sign(payload, JWT_SECRET, { expiresIn: TOKEN_TTL });
  }

  async register(input: RegisterInput) {
    const existing = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, input.email))
      .limit(1);

    if (existing.length) {
      throw new Error("Email already in use");
    }

    const passwordHash = await bcrypt.hash(input.password, 10);

    const [created] = await db
      .insert(users)
      .values({
        id: randomUUID(),
        email: input.email,
        passwordHash,
        fullName: input.fullName,
      })
      .returning({
        id: users.id,
        email: users.email,
        fullName: users.fullName,
      });

    const token = this.signToken({ userId: created.id, email: created.email });

    return { user: created, token };
  }

  async login(input: LoginInput) {
    const [found] = await db
      .select({
        id: users.id,
        email: users.email,
        fullName: users.fullName,
        passwordHash: users.passwordHash,
      })
      .from(users)
      .where(eq(users.email, input.email));

    if (!found) {
      throw new Error("Invalid credentials");
    }

    const ok = await bcrypt.compare(input.password, found.passwordHash);
    if (!ok) {
      throw new Error("Invalid credentials");
    }

    const { passwordHash: _ignored, ...user } = found;
    const token = this.signToken({ userId: user.id, email: user.email });

    return { user, token };
  }
}