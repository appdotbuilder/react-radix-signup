import { db } from '../db';
import { usersTable } from '../db/schema';
import { type SignUpInput, type SignUpResponse } from '../schema';
import { eq } from 'drizzle-orm';

export async function signUp(input: SignUpInput): Promise<SignUpResponse> {
  try {
    // Check if user already exists
    const existingUsers = await db.select()
      .from(usersTable)
      .where(eq(usersTable.email, input.email))
      .execute();

    if (existingUsers.length > 0) {
      return {
        success: false,
        message: 'User with this email already exists'
      };
    }

    // Hash the password using Bun's built-in password hashing
    const passwordHash = await Bun.password.hash(input.password);

    // Create new user record
    const result = await db.insert(usersTable)
      .values({
        email: input.email,
        password_hash: passwordHash,
        first_name: input.first_name,
        last_name: input.last_name
      })
      .returning()
      .execute();

    const user = result[0];
    
    // Return success response with public user data (excluding password hash)
    return {
      success: true,
      user: {
        id: user.id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        created_at: user.created_at,
        updated_at: user.updated_at
      },
      message: 'User registered successfully'
    };
  } catch (error) {
    console.error('User registration failed:', error);
    throw error;
  }
}