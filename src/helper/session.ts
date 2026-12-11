import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { User } from "@/models/User";
import { Role } from "@/enums";
import { SessionUser } from "@/interfaces";

export async function getSessionUser(): Promise<SessionUser | null> {
  const session = await getServerSession(authOptions);
  const id = session?.user?.id;
  if (!id) return null;
  const record = await User.findById(id).select("name email role isBlocked");
  if (!record || record.isBlocked) return null;
  return { id: record.id, name: record.name, email: record.email, role: record.role as Role };
}
