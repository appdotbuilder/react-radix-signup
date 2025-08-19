import { db } from '../db';
import { usersTable } from '../db/schema';
import { eq } from 'drizzle-orm';
import { type PublicUser } from '../schema';

export async function getUser(userId: number): Promise<PublicUser | null> {
  try {
    // Find user by ID in the database
    const users = await db.select({
      id: usersTable.id,
      email: usersTable.email,
      first_name: usersTable.first_name,
      last_name: usersTable.last_name,
      created_at: usersTable.created_at,
      updated_at: usersTable.updated_at
    })
    .from(usersTable)
    .where(eq(usersTable.id, userId))
    .execute();

    // Return null if user doesn't exist
    if (users.length === 0) {
      return null;
    }

    // Return public user data (excluding password hash)
    return users[0];
  } catch (error) {
    console.error('Get user failed:', error);
    throw error;
  }
}