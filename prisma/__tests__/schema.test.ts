import * as fs from 'fs';
import * as path from 'path';

describe('Prisma Schema Validation', () => {
  let schemaContent: string;

  beforeAll(() => {
    const schemaPath = path.join(__dirname, '../schema.prisma');
    schemaContent = fs.readFileSync(schemaPath, 'utf-8');
  });

  describe('Schema File Structure', () => {
    it('should have a valid schema file', () => {
      expect(schemaContent).toBeDefined();
      expect(schemaContent.length).toBeGreaterThan(0);
    });

    it('should contain generator client configuration', () => {
      expect(schemaContent).toContain('generator client');
      expect(schemaContent).toContain('provider = "prisma-client-js"');
    });

    it('should specify custom output path for generated client', () => {
      expect(schemaContent).toContain('output   = "../src/generated/prisma"');
    });

    it('should contain datasource db configuration', () => {
      expect(schemaContent).toContain('datasource db');
      expect(schemaContent).toContain('provider = "postgresql"');
      expect(schemaContent).toContain('url      = env("DATABASE_URL")');
    });
  });

  describe('User Model', () => {
    it('should define User model', () => {
      expect(schemaContent).toContain('model User');
    });

    it('should have id field as primary key with autoincrement', () => {
      const userModelMatch = schemaContent.match(/model User\s*{[^}]+}/s);
      expect(userModelMatch).toBeTruthy();
      
      const userModel = userModelMatch![0];
      expect(userModel).toContain('id');
      expect(userModel).toContain('@id');
      expect(userModel).toContain('@default(autoincrement())');
    });

    it('should have email field with unique constraint', () => {
      const userModelMatch = schemaContent.match(/model User\s*{[^}]+}/s);
      const userModel = userModelMatch![0];
      
      expect(userModel).toContain('email');
      expect(userModel).toContain('String');
      expect(userModel).toContain('@unique');
    });

    it('should have optional name field', () => {
      const userModelMatch = schemaContent.match(/model User\s*{[^}]+}/s);
      const userModel = userModelMatch![0];
      
      expect(userModel).toContain('name');
      expect(userModel).toContain('String?');
    });

    it('should have posts relation to Post model', () => {
      const userModelMatch = schemaContent.match(/model User\s*{[^}]+}/s);
      const userModel = userModelMatch![0];
      
      expect(userModel).toContain('posts');
      expect(userModel).toContain('Post[]');
    });

    it('should have exactly the required fields', () => {
      const userModelMatch = schemaContent.match(/model User\s*{[^}]+}/s);
      const userModel = userModelMatch![0];
      
      // Check for all required field names
      expect(userModel).toMatch(/\bid\b/);
      expect(userModel).toMatch(/\bemail\b/);
      expect(userModel).toMatch(/\bname\b/);
      expect(userModel).toMatch(/\bposts\b/);
    });
  });

  describe('Post Model', () => {
    it('should define Post model', () => {
      expect(schemaContent).toContain('model Post');
    });

    it('should have id field as primary key with autoincrement', () => {
      const postModelMatch = schemaContent.match(/model Post\s*{[^}]+}/s);
      expect(postModelMatch).toBeTruthy();
      
      const postModel = postModelMatch![0];
      expect(postModel).toContain('id');
      expect(postModel).toContain('@id');
      expect(postModel).toContain('@default(autoincrement())');
    });

    it('should have required title field', () => {
      const postModelMatch = schemaContent.match(/model Post\s*{[^}]+}/s);
      const postModel = postModelMatch![0];
      
      expect(postModel).toContain('title');
      expect(postModel).toContain('String');
      // Ensure it's not optional (no ? after String)
      expect(postModel).toMatch(/title\s+String(?!\?)/);
    });

    it('should have optional content field', () => {
      const postModelMatch = schemaContent.match(/model Post\s*{[^}]+}/s);
      const postModel = postModelMatch![0];
      
      expect(postModel).toContain('content');
      expect(postModel).toContain('String?');
    });

    it('should have published field with default false', () => {
      const postModelMatch = schemaContent.match(/model Post\s*{[^}]+}/s);
      const postModel = postModelMatch![0];
      
      expect(postModel).toContain('published');
      expect(postModel).toContain('Boolean');
      expect(postModel).toContain('@default(false)');
    });

    it('should have authorId foreign key field', () => {
      const postModelMatch = schemaContent.match(/model Post\s*{[^}]+}/s);
      const postModel = postModelMatch![0];
      
      expect(postModel).toContain('authorId');
      expect(postModel).toContain('Int');
    });

    it('should have author relation to User model', () => {
      const postModelMatch = schemaContent.match(/model Post\s*{[^}]+}/s);
      const postModel = postModelMatch![0];
      
      expect(postModel).toContain('author');
      expect(postModel).toContain('User');
      expect(postModel).toContain('@relation(fields: [authorId], references: [id])');
    });

    it('should have all required fields', () => {
      const postModelMatch = schemaContent.match(/model Post\s*{[^}]+}/s);
      const postModel = postModelMatch![0];
      
      expect(postModel).toMatch(/\bid\b/);
      expect(postModel).toMatch(/\btitle\b/);
      expect(postModel).toMatch(/\bcontent\b/);
      expect(postModel).toMatch(/\bpublished\b/);
      expect(postModel).toMatch(/\bauthorId\b/);
      expect(postModel).toMatch(/\bauthor\b/);
    });
  });

  describe('Model Relationships', () => {
    it('should define one-to-many relationship between User and Post', () => {
      // User has many Posts
      const userModelMatch = schemaContent.match(/model User\s*{[^}]+}/s);
      expect(userModelMatch![0]).toContain('posts Post[]');
      
      // Post belongs to one User
      const postModelMatch = schemaContent.match(/model Post\s*{[^}]+}/s);
      expect(postModelMatch![0]).toContain('author    User');
    });

    it('should have proper foreign key constraint in Post model', () => {
      const postModelMatch = schemaContent.match(/model Post\s*{[^}]+}/s);
      const postModel = postModelMatch![0];
      
      // Check for @relation directive with fields and references
      expect(postModel).toContain('fields: [authorId]');
      expect(postModel).toContain('references: [id]');
    });

    it('should reference User.id from Post.authorId', () => {
      const relationMatch = schemaContent.match(/@relation\([^)]+\)/);
      expect(relationMatch).toBeTruthy();
      expect(relationMatch![0]).toContain('authorId');
      expect(relationMatch![0]).toContain('[id]');
    });
  });

  describe('Field Types', () => {
    it('should use Int for all id fields', () => {
      const userIdMatch = schemaContent.match(/model User\s*{[^}]*id\s+Int/s);
      const postIdMatch = schemaContent.match(/model Post\s*{[^}]*id\s+Int/s);
      
      expect(userIdMatch).toBeTruthy();
      expect(postIdMatch).toBeTruthy();
    });

    it('should use String for text fields', () => {
      expect(schemaContent).toMatch(/email\s+String/);
      expect(schemaContent).toMatch(/name\s+String\?/);
      expect(schemaContent).toMatch(/title\s+String/);
      expect(schemaContent).toMatch(/content\s+String\?/);
    });

    it('should use Boolean for published field', () => {
      expect(schemaContent).toMatch(/published\s+Boolean/);
    });
  });

  describe('Constraints and Defaults', () => {
    it('should have @unique constraint on User.email', () => {
      const userModelMatch = schemaContent.match(/model User\s*{[^}]+}/s);
      const emailLine = userModelMatch![0].match(/email.*@unique/);
      expect(emailLine).toBeTruthy();
    });

    it('should have @default(autoincrement()) on all id fields', () => {
      const userIdMatch = schemaContent.match(/model User\s*{[^}]*id\s+Int[^}]*@default\(autoincrement\(\)\)/s);
      const postIdMatch = schemaContent.match(/model Post\s*{[^}]*id\s+Int[^}]*@default\(autoincrement\(\)\)/s);
      
      expect(userIdMatch).toBeTruthy();
      expect(postIdMatch).toBeTruthy();
    });

    it('should have @default(false) on Post.published', () => {
      const publishedMatch = schemaContent.match(/published\s+Boolean\s+@default\(false\)/);
      expect(publishedMatch).toBeTruthy();
    });

    it('should have @id decorator on all primary key fields', () => {
      const userModel = schemaContent.match(/model User\s*{[^}]+}/s)![0];
      const postModel = schemaContent.match(/model Post\s*{[^}]+}/s)![0];
      
      expect(userModel).toMatch(/id\s+Int\s+@id/);
      expect(postModel).toMatch(/id\s+Int\s+@id/);
    });
  });

  describe('Database Provider Configuration', () => {
    it('should use PostgreSQL as the database provider', () => {
      const datasourceMatch = schemaContent.match(/datasource db\s*{[^}]+}/s);
      expect(datasourceMatch).toBeTruthy();
      expect(datasourceMatch![0]).toContain('provider = "postgresql"');
    });

    it('should reference DATABASE_URL environment variable', () => {
      expect(schemaContent).toContain('env("DATABASE_URL")');
    });
  });

  describe('Generator Configuration', () => {
    it('should use prisma-client-js generator', () => {
      const generatorMatch = schemaContent.match(/generator client\s*{[^}]+}/s);
      expect(generatorMatch).toBeTruthy();
      expect(generatorMatch![0]).toContain('provider = "prisma-client-js"');
    });

    it('should have custom output path configured', () => {
      const generatorMatch = schemaContent.match(/generator client\s*{[^}]+}/s);
      expect(generatorMatch![0]).toContain('output');
      expect(generatorMatch![0]).toContain('../src/generated/prisma');
    });
  });

  describe('Schema Completeness', () => {
    it('should have exactly two models defined', () => {
      const modelMatches = schemaContent.match(/model \w+/g);
      expect(modelMatches).toHaveLength(2);
      expect(modelMatches).toContain('model User');
      expect(modelMatches).toContain('model Post');
    });

    it('should not have any syntax errors in model definitions', () => {
      // Check that all model blocks are properly closed
      const openBraces = (schemaContent.match(/{/g) || []).length;
      const closeBraces = (schemaContent.match(/}/g) || []).length;
      expect(openBraces).toBe(closeBraces);
    });

    it('should have comments explaining the schema', () => {
      expect(schemaContent).toContain('//');
    });
  });

  describe('Optional vs Required Fields', () => {
    it('should mark appropriate fields as optional with ?', () => {
      // Optional fields
      expect(schemaContent).toMatch(/name\s+String\?/);
      expect(schemaContent).toMatch(/content\s+String\?/);
    });

    it('should not mark required fields as optional', () => {
      const userModel = schemaContent.match(/model User\s*{[^}]+}/s)![0];
      const postModel = schemaContent.match(/model Post\s*{[^}]+}/s)![0];
      
      // Required fields should not have ?
      expect(userModel).toMatch(/email\s+String\s+@unique/);
      expect(postModel).toMatch(/title\s+String(?!\?)/);
      expect(postModel).toMatch(/authorId\s+Int(?!\?)/);
    });
  });

  describe('Referential Integrity', () => {
    it('should define foreign key relationship properly', () => {
      const postModel = schemaContent.match(/model Post\s*{[^}]+}/s)![0];
      
      // Should have both the foreign key field and the relation field
      expect(postModel).toContain('authorId');
      expect(postModel).toContain('author');
      expect(postModel).toMatch(/@relation\([^)]*fields:\s*\[authorId\][^)]*references:\s*\[id\][^)]*\)/);
    });

    it('should properly link Post.authorId to User.id', () => {
      const relationPattern = /@relation\(fields:\s*\[authorId\],\s*references:\s*\[id\]\)/;
      expect(schemaContent).toMatch(relationPattern);
    });
  });
});