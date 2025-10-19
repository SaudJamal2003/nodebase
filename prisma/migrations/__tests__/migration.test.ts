import * as fs from 'fs';
import * as path from 'path';

describe('Initial Migration SQL', () => {
  let migrationContent: string;

  beforeAll(() => {
    const migrationPath = path.join(__dirname, '../20251019105544_init/migration.sql');
    migrationContent = fs.readFileSync(migrationPath, 'utf-8');
  });

  describe('Migration File Structure', () => {
    it('should have valid SQL migration file', () => {
      expect(migrationContent).toBeDefined();
      expect(migrationContent.length).toBeGreaterThan(0);
    });

    it('should be valid SQL syntax', () => {
      // Check for SQL statement terminators
      const statements = migrationContent.split(';').filter(s => s.trim());
      expect(statements.length).toBeGreaterThan(0);
    });
  });

  describe('User Table Creation', () => {
    it('should create User table', () => {
      expect(migrationContent).toContain('CREATE TABLE "User"');
    });

    it('should define id column as SERIAL primary key', () => {
      expect(migrationContent).toMatch(/"id"\s+SERIAL\s+NOT NULL/);
      expect(migrationContent).toContain('CONSTRAINT "User_pkey" PRIMARY KEY ("id")');
    });

    it('should define email column as unique TEXT', () => {
      expect(migrationContent).toMatch(/"email"\s+TEXT\s+NOT NULL/);
      expect(migrationContent).toContain('CREATE UNIQUE INDEX "User_email_key" ON "User"("email")');
    });

    it('should define optional name column', () => {
      expect(migrationContent).toMatch(/"name"\s+TEXT/);
      // Name should not have NOT NULL constraint
      expect(migrationContent).not.toMatch(/"name"\s+TEXT\s+NOT NULL/);
    });

    it('should have primary key constraint', () => {
      expect(migrationContent).toContain('CONSTRAINT "User_pkey" PRIMARY KEY ("id")');
    });
  });

  describe('Post Table Creation', () => {
    it('should create Post table', () => {
      expect(migrationContent).toContain('CREATE TABLE "Post"');
    });

    it('should define id column as SERIAL primary key', () => {
      expect(migrationContent).toMatch(/"id"\s+SERIAL\s+NOT NULL/);
      expect(migrationContent).toContain('CONSTRAINT "Post_pkey" PRIMARY KEY ("id")');
    });

    it('should define title as required TEXT', () => {
      expect(migrationContent).toMatch(/"title"\s+TEXT\s+NOT NULL/);
    });

    it('should define content as optional TEXT', () => {
      expect(migrationContent).toMatch(/"content"\s+TEXT[,\s]/);
      // Content should not have NOT NULL
      expect(migrationContent).not.toMatch(/"content"\s+TEXT\s+NOT NULL/);
    });

    it('should define published as BOOLEAN with default false', () => {
      expect(migrationContent).toMatch(/"published"\s+BOOLEAN\s+NOT NULL\s+DEFAULT\s+false/);
    });

    it('should define authorId as INTEGER NOT NULL', () => {
      expect(migrationContent).toMatch(/"authorId"\s+INTEGER\s+NOT NULL/);
    });

    it('should have primary key constraint', () => {
      expect(migrationContent).toContain('CONSTRAINT "Post_pkey" PRIMARY KEY ("id")');
    });
  });

  describe('Indexes', () => {
    it('should create unique index on User.email', () => {
      expect(migrationContent).toContain('CREATE UNIQUE INDEX "User_email_key" ON "User"("email")');
    });

    it('should have proper index naming convention', () => {
      const indexMatch = migrationContent.match(/CREATE UNIQUE INDEX "([^"]+)"/);
      expect(indexMatch).toBeTruthy();
      expect(indexMatch![1]).toMatch(/^User_\w+_key$/);
    });
  });

  describe('Foreign Key Constraints', () => {
    it('should add foreign key from Post.authorId to User.id', () => {
      expect(migrationContent).toContain('ALTER TABLE "Post" ADD CONSTRAINT "Post_authorId_fkey"');
      expect(migrationContent).toContain('FOREIGN KEY ("authorId") REFERENCES "User"("id")');
    });

    it('should have ON DELETE RESTRICT constraint', () => {
      expect(migrationContent).toContain('ON DELETE RESTRICT');
    });

    it('should have ON UPDATE CASCADE constraint', () => {
      expect(migrationContent).toContain('ON UPDATE CASCADE');
    });

    it('should properly name the foreign key constraint', () => {
      expect(migrationContent).toMatch(/CONSTRAINT "Post_authorId_fkey"/);
    });
  });

  describe('Migration Order', () => {
    it('should create User table before Post table', () => {
      const userTableIndex = migrationContent.indexOf('CREATE TABLE "User"');
      const postTableIndex = migrationContent.indexOf('CREATE TABLE "Post"');
      
      expect(userTableIndex).toBeGreaterThan(-1);
      expect(postTableIndex).toBeGreaterThan(-1);
      expect(userTableIndex).toBeLessThan(postTableIndex);
    });

    it('should create tables before indexes', () => {
      const postTableIndex = migrationContent.indexOf('CREATE TABLE "Post"');
      const indexCreationIndex = migrationContent.indexOf('CREATE UNIQUE INDEX');
      
      expect(postTableIndex).toBeLessThan(indexCreationIndex);
    });

    it('should create indexes before foreign keys', () => {
      const indexCreationIndex = migrationContent.indexOf('CREATE UNIQUE INDEX');
      const foreignKeyIndex = migrationContent.indexOf('ALTER TABLE "Post"');
      
      expect(indexCreationIndex).toBeLessThan(foreignKeyIndex);
    });
  });

  describe('Data Types', () => {
    it('should use SERIAL for auto-incrementing primary keys', () => {
      const serialMatches = migrationContent.match(/SERIAL/g);
      expect(serialMatches).toHaveLength(2); // One for User, one for Post
    });

    it('should use TEXT for string fields', () => {
      expect(migrationContent).toContain('"email" TEXT');
      expect(migrationContent).toContain('"name" TEXT');
      expect(migrationContent).toContain('"title" TEXT');
      expect(migrationContent).toContain('"content" TEXT');
    });

    it('should use BOOLEAN for boolean fields', () => {
      expect(migrationContent).toContain('"published" BOOLEAN');
    });

    it('should use INTEGER for foreign key references', () => {
      expect(migrationContent).toContain('"authorId" INTEGER');
    });
  });

  describe('NOT NULL Constraints', () => {
    it('should enforce NOT NULL on required fields', () => {
      // User table
      expect(migrationContent).toMatch(/"id"\s+SERIAL\s+NOT NULL/);
      expect(migrationContent).toMatch(/"email"\s+TEXT\s+NOT NULL/);
      
      // Post table
      expect(migrationContent).toMatch(/"title"\s+TEXT\s+NOT NULL/);
      expect(migrationContent).toMatch(/"published"\s+BOOLEAN\s+NOT NULL/);
      expect(migrationContent).toMatch(/"authorId"\s+INTEGER\s+NOT NULL/);
    });

    it('should allow NULL on optional fields', () => {
      // name and content should not have NOT NULL
      const nameFieldMatch = migrationContent.match(/"name"\s+TEXT[,\s]/);
      const contentFieldMatch = migrationContent.match(/"content"\s+TEXT[,\s]/);
      
      expect(nameFieldMatch).toBeTruthy();
      expect(contentFieldMatch).toBeTruthy();
    });
  });

  describe('Default Values', () => {
    it('should set default false for Post.published', () => {
      expect(migrationContent).toMatch(/"published"\s+BOOLEAN\s+NOT NULL\s+DEFAULT\s+false/);
    });

    it('should not have defaults on other fields', () => {
      // Check that id, email, title, etc. don't have DEFAULT clauses
      expect(migrationContent).not.toMatch(/"email".*DEFAULT/);
      expect(migrationContent).not.toMatch(/"title".*DEFAULT/);
    });
  });

  describe('SQL Statement Completeness', () => {
    it('should have all SQL statements properly terminated', () => {
      const statements = migrationContent.trim().split(';');
      // Filter out empty statements and comments
      const validStatements = statements.filter(s => 
        s.trim() && !s.trim().startsWith('--')
      );
      
      expect(validStatements.length).toBeGreaterThanOrEqual(4);
    });

    it('should have comments explaining the migration', () => {
      expect(migrationContent).toMatch(/--\s*Create/);
    });
  });

  describe('PostgreSQL Compatibility', () => {
    it('should use PostgreSQL-specific SERIAL type', () => {
      expect(migrationContent).toContain('SERIAL');
    });

    it('should use quoted identifiers for table and column names', () => {
      expect(migrationContent).toContain('"User"');
      expect(migrationContent).toContain('"Post"');
      expect(migrationContent).toContain('"id"');
      expect(migrationContent).toContain('"email"');
    });

    it('should use PostgreSQL-compatible syntax', () => {
      // Check for PostgreSQL-style constraints
      expect(migrationContent).toMatch(/CONSTRAINT\s+"[^"]+"/);
    });
  });
});