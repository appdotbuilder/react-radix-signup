import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable } from '../db/schema';
import { type SignInInput } from '../schema';
import { signIn } from '../handlers/sign_in';

// Test input data
const validSignInInput: SignInInput = {
  email: 'test@example.com',
  password: 'password123'
};

const invalidEmailInput: SignInInput = {
  email: 'nonexistent@example.com',
  password: 'password123'
};

const invalidPasswordInput: SignInInput = {
  email: 'test@example.com',
  password: 'wrongpassword'
};

describe('signIn', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should sign in user with valid credentials', async () => {
    // Create a test user
    const hashedPassword = await Bun.password.hash('password123');
    await db.insert(usersTable).values({
      email: 'test@example.com',
      password_hash: hashedPassword,
      first_name: 'John',
      last_name: 'Doe'
    }).execute();

    const result = await signIn(validSignInInput);

    expect(result.success).toBe(true);
    expect(result.message).toEqual('User signed in successfully');
    expect(result.user).toBeDefined();
    expect(result.user!.email).toEqual('test@example.com');
    expect(result.user!.first_name).toEqual('John');
    expect(result.user!.last_name).toEqual('Doe');
    expect(result.user!.id).toBeDefined();
    expect(result.user!.created_at).toBeInstanceOf(Date);
    expect(result.user!.updated_at).toBeInstanceOf(Date);
    // Ensure password hash is not included in response
    expect((result.user as any).password_hash).toBeUndefined();
  });

  it('should reject sign in with invalid email', async () => {
    // Create a test user but use different email for sign in
    const hashedPassword = await Bun.password.hash('password123');
    await db.insert(usersTable).values({
      email: 'test@example.com',
      password_hash: hashedPassword,
      first_name: 'John',
      last_name: 'Doe'
    }).execute();

    const result = await signIn(invalidEmailInput);

    expect(result.success).toBe(false);
    expect(result.message).toEqual('Invalid email or password');
    expect(result.user).toBeUndefined();
  });

  it('should reject sign in with invalid password', async () => {
    // Create a test user
    const hashedPassword = await Bun.password.hash('password123');
    await db.insert(usersTable).values({
      email: 'test@example.com',
      password_hash: hashedPassword,
      first_name: 'John',
      last_name: 'Doe'
    }).execute();

    const result = await signIn(invalidPasswordInput);

    expect(result.success).toBe(false);
    expect(result.message).toEqual('Invalid email or password');
    expect(result.user).toBeUndefined();
  });

  it('should reject sign in when no user exists', async () => {
    // Don't create any user in database
    const result = await signIn(validSignInInput);

    expect(result.success).toBe(false);
    expect(result.message).toEqual('Invalid email or password');
    expect(result.user).toBeUndefined();
  });

  it('should handle case-sensitive email correctly', async () => {
    // Create user with lowercase email
    const hashedPassword = await Bun.password.hash('password123');
    await db.insert(usersTable).values({
      email: 'test@example.com',
      password_hash: hashedPassword,
      first_name: 'John',
      last_name: 'Doe'
    }).execute();

    // Try to sign in with uppercase email
    const upperCaseEmailInput: SignInInput = {
      email: 'TEST@EXAMPLE.COM',
      password: 'password123'
    };

    const result = await signIn(upperCaseEmailInput);

    expect(result.success).toBe(false);
    expect(result.message).toEqual('Invalid email or password');
    expect(result.user).toBeUndefined();
  });

  it('should verify password hash correctly', async () => {
    // Create user with specific password hash
    const password = 'testPassword456';
    const hashedPassword = await Bun.password.hash(password);
    
    await db.insert(usersTable).values({
      email: 'test@example.com',
      password_hash: hashedPassword,
      first_name: 'Jane',
      last_name: 'Smith'
    }).execute();

    // Sign in with correct password
    const correctPasswordInput: SignInInput = {
      email: 'test@example.com',
      password: password
    };

    const result = await signIn(correctPasswordInput);

    expect(result.success).toBe(true);
    expect(result.user!.first_name).toEqual('Jane');
    expect(result.user!.last_name).toEqual('Smith');
  });
});