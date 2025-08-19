import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable } from '../db/schema';
import { type SignUpInput } from '../schema';
import { signUp } from '../handlers/sign_up';
import { eq } from 'drizzle-orm';

// Test input data
const testInput: SignUpInput = {
  email: 'test@example.com',
  password: 'testpassword123',
  first_name: 'John',
  last_name: 'Doe'
};

describe('signUp', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should create a new user successfully', async () => {
    const result = await signUp(testInput);

    // Verify response structure
    expect(result.success).toBe(true);
    expect(result.message).toEqual('User registered successfully');
    expect(result.user).toBeDefined();
    
    // Verify user data
    expect(result.user!.email).toEqual('test@example.com');
    expect(result.user!.first_name).toEqual('John');
    expect(result.user!.last_name).toEqual('Doe');
    expect(result.user!.id).toBeDefined();
    expect(result.user!.created_at).toBeInstanceOf(Date);
    expect(result.user!.updated_at).toBeInstanceOf(Date);
  });

  it('should save user to database correctly', async () => {
    const result = await signUp(testInput);

    // Query database to verify user was created
    const users = await db.select()
      .from(usersTable)
      .where(eq(usersTable.email, 'test@example.com'))
      .execute();

    expect(users).toHaveLength(1);
    
    const user = users[0];
    expect(user.email).toEqual('test@example.com');
    expect(user.first_name).toEqual('John');
    expect(user.last_name).toEqual('Doe');
    expect(user.password_hash).toBeDefined();
    expect(user.password_hash).not.toEqual('testpassword123'); // Password should be hashed
    expect(user.created_at).toBeInstanceOf(Date);
    expect(user.updated_at).toBeInstanceOf(Date);
    
    // Verify user ID matches response
    expect(user.id).toEqual(result.user!.id);
  });

  it('should hash the password correctly', async () => {
    const result = await signUp(testInput);

    // Get user from database
    const users = await db.select()
      .from(usersTable)
      .where(eq(usersTable.email, 'test@example.com'))
      .execute();

    const user = users[0];
    
    // Verify password was hashed using Bun's password verification
    const isValidPassword = await Bun.password.verify('testpassword123', user.password_hash);
    expect(isValidPassword).toBe(true);
    
    // Verify wrong password fails
    const isWrongPassword = await Bun.password.verify('wrongpassword', user.password_hash);
    expect(isWrongPassword).toBe(false);
  });

  it('should not return password hash in response', async () => {
    const result = await signUp(testInput);

    expect(result.user).toBeDefined();
    expect(result.user).not.toHaveProperty('password_hash');
  });

  it('should prevent duplicate email registration', async () => {
    // Create first user
    await signUp(testInput);

    // Try to create second user with same email
    const duplicateInput: SignUpInput = {
      email: 'test@example.com', // Same email
      password: 'differentpassword',
      first_name: 'Jane',
      last_name: 'Smith'
    };

    const result = await signUp(duplicateInput);

    expect(result.success).toBe(false);
    expect(result.message).toEqual('User with this email already exists');
    expect(result.user).toBeUndefined();
  });

  it('should handle different email cases properly', async () => {
    // Create first user
    await signUp(testInput);

    // Try to create user with different case email
    const caseTestInput: SignUpInput = {
      email: 'TEST@EXAMPLE.COM',
      password: 'password123',
      first_name: 'Jane',
      last_name: 'Smith'
    };

    const result = await signUp(caseTestInput);

    // Should succeed since PostgreSQL email comparison is case-sensitive by default
    expect(result.success).toBe(true);
    expect(result.user!.email).toEqual('TEST@EXAMPLE.COM');
  });

  it('should create multiple users with different emails', async () => {
    // Create first user
    const result1 = await signUp(testInput);

    // Create second user with different email
    const secondInput: SignUpInput = {
      email: 'jane@example.com',
      password: 'anotherpassword',
      first_name: 'Jane',
      last_name: 'Smith'
    };

    const result2 = await signUp(secondInput);

    // Both should succeed
    expect(result1.success).toBe(true);
    expect(result2.success).toBe(true);
    
    // Verify both users exist in database
    const users = await db.select()
      .from(usersTable)
      .execute();

    expect(users).toHaveLength(2);
    
    const emails = users.map(user => user.email);
    expect(emails).toContain('test@example.com');
    expect(emails).toContain('jane@example.com');
  });

  it('should handle special characters in names correctly', async () => {
    const specialInput: SignUpInput = {
      email: 'special@example.com',
      password: 'password123',
      first_name: "O'Connor",
      last_name: 'Smith-Jones'
    };

    const result = await signUp(specialInput);

    expect(result.success).toBe(true);
    expect(result.user!.first_name).toEqual("O'Connor");
    expect(result.user!.last_name).toEqual('Smith-Jones');
  });
});