import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable } from '../db/schema';
import { getUser } from '../handlers/get_user';

describe('getUser', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return user data without password hash when user exists', async () => {
    // Create a test user first
    const testUser = await db.insert(usersTable)
      .values({
        email: 'john.doe@example.com',
        password_hash: 'hashed_password_123',
        first_name: 'John',
        last_name: 'Doe'
      })
      .returning()
      .execute();

    const userId = testUser[0].id;
    const result = await getUser(userId);

    // Verify user data is returned correctly
    expect(result).not.toBeNull();
    expect(result!.id).toEqual(userId);
    expect(result!.email).toEqual('john.doe@example.com');
    expect(result!.first_name).toEqual('John');
    expect(result!.last_name).toEqual('Doe');
    expect(result!.created_at).toBeInstanceOf(Date);
    expect(result!.updated_at).toBeInstanceOf(Date);

    // Verify password hash is NOT included in the result
    expect((result as any).password_hash).toBeUndefined();
  });

  it('should return null when user does not exist', async () => {
    const nonExistentUserId = 99999;
    const result = await getUser(nonExistentUserId);

    expect(result).toBeNull();
  });

  it('should handle multiple users correctly', async () => {
    // Create multiple test users
    const users = await db.insert(usersTable)
      .values([
        {
          email: 'user1@example.com',
          password_hash: 'hash1',
          first_name: 'User',
          last_name: 'One'
        },
        {
          email: 'user2@example.com',
          password_hash: 'hash2',
          first_name: 'User',
          last_name: 'Two'
        }
      ])
      .returning()
      .execute();

    // Get first user
    const result1 = await getUser(users[0].id);
    expect(result1).not.toBeNull();
    expect(result1!.email).toEqual('user1@example.com');
    expect(result1!.first_name).toEqual('User');
    expect(result1!.last_name).toEqual('One');

    // Get second user
    const result2 = await getUser(users[1].id);
    expect(result2).not.toBeNull();
    expect(result2!.email).toEqual('user2@example.com');
    expect(result2!.first_name).toEqual('User');
    expect(result2!.last_name).toEqual('Two');

    // Verify they are different users
    expect(result1!.id).not.toEqual(result2!.id);
  });

  it('should return user with correct timestamp types', async () => {
    // Create a test user
    const testUser = await db.insert(usersTable)
      .values({
        email: 'timestamp.user@example.com',
        password_hash: 'password_hash',
        first_name: 'Timestamp',
        last_name: 'User'
      })
      .returning()
      .execute();

    const result = await getUser(testUser[0].id);

    expect(result).not.toBeNull();
    expect(result!.created_at).toBeInstanceOf(Date);
    expect(result!.updated_at).toBeInstanceOf(Date);
    
    // Verify timestamps are reasonable (within last minute)
    const now = new Date();
    const oneMinuteAgo = new Date(now.getTime() - 60000);
    expect(result!.created_at >= oneMinuteAgo).toBe(true);
    expect(result!.updated_at >= oneMinuteAgo).toBe(true);
  });
});