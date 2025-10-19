import { PrismaClient } from '@/generated/prisma';

// Mock the PrismaClient
jest.mock('@/generated/prisma', () => {
  const mockPrismaClient = {
    $connect: jest.fn().mockResolvedValue(undefined),
    $disconnect: jest.fn().mockResolvedValue(undefined),
    user: {},
    post: {},
  };
  
  return {
    PrismaClient: jest.fn(() => mockPrismaClient),
  };
});

describe('Database Client (db.ts)', () => {
  let originalNodeEnv: string | undefined;
  let originalGlobalPrisma: any;

  beforeEach(() => {
    // Store original values
    originalNodeEnv = process.env.NODE_ENV;
    originalGlobalPrisma = (global as any).prisma;
    
    // Clear module cache to get fresh imports
    jest.resetModules();
    jest.clearAllMocks();
    
    // Clean up global prisma
    delete (global as any).prisma;
  });

  afterEach(() => {
    // Restore original values
    process.env.NODE_ENV = originalNodeEnv;
    if (originalGlobalPrisma) {
      (global as any).prisma = originalGlobalPrisma;
    } else {
      delete (global as any).prisma;
    }
  });

  describe('Singleton Pattern', () => {
    it('should create a new PrismaClient instance', () => {
      process.env.NODE_ENV = 'development';
      
      const prisma = require('../db').default;
      
      expect(PrismaClient).toHaveBeenCalled();
      expect(prisma).toBeDefined();
      expect(prisma).toBeInstanceOf(Object);
    });

    it('should cache the Prisma instance in development environment', () => {
      process.env.NODE_ENV = 'development';
      
      // First import
      const prisma1 = require('../db').default;
      
      // Clear mock call history but keep the instance
      jest.clearAllMocks();
      
      // Second import - should reuse from global
      jest.resetModules();
      (global as any).prisma = prisma1;
      const prisma2 = require('../db').default;
      
      // Should not create a new instance on second import
      expect(prisma1).toBe(prisma2);
    });

    it('should cache the Prisma instance in test environment', () => {
      process.env.NODE_ENV = 'test';
      
      const prisma1 = require('../db').default;
      jest.clearAllMocks();
      
      jest.resetModules();
      (global as any).prisma = prisma1;
      const prisma2 = require('../db').default;
      
      expect(prisma1).toBe(prisma2);
    });

    it('should not cache the Prisma instance in production environment', () => {
      process.env.NODE_ENV = 'production';
      
      const prisma = require('../db').default;
      
      // In production, global.prisma should not be set
      expect((global as any).prisma).toBeUndefined();
    });
  });

  describe('PrismaClient Initialization', () => {
    it('should initialize PrismaClient without errors', () => {
      process.env.NODE_ENV = 'development';
      
      expect(() => {
        require('../db').default;
      }).not.toThrow();
    });

    it('should return a valid Prisma client with database methods', () => {
      process.env.NODE_ENV = 'development';
      
      const prisma = require('../db').default;
      
      // Verify the client has expected database access methods
      expect(prisma).toHaveProperty('user');
      expect(prisma).toHaveProperty('post');
    });

    it('should create only one instance when imported multiple times in non-production', () => {
      process.env.NODE_ENV = 'development';
      
      const prisma1 = require('../db').default;
      const globalPrisma = (global as any).prisma;
      
      expect(globalPrisma).toBeDefined();
      expect(globalPrisma).toBe(prisma1);
    });
  });

  describe('Environment-specific Behavior', () => {
    it('should handle undefined NODE_ENV as non-production', () => {
      delete process.env.NODE_ENV;
      
      const prisma = require('../db').default;
      
      // When NODE_ENV is undefined, it should behave as non-production
      expect((global as any).prisma).toBeDefined();
    });

    it('should handle empty NODE_ENV as non-production', () => {
      process.env.NODE_ENV = '';
      
      const prisma = require('../db').default;
      
      expect((global as any).prisma).toBeDefined();
    });

    it('should respect production environment exactly', () => {
      process.env.NODE_ENV = 'production';
      
      const prisma = require('../db').default;
      
      expect((global as any).prisma).toBeUndefined();
    });

    it('should treat staging as non-production', () => {
      process.env.NODE_ENV = 'staging';
      
      const prisma = require('../db').default;
      
      expect((global as any).prisma).toBeDefined();
    });
  });

  describe('Global Object Type Safety', () => {
    it('should properly cast global object for Prisma storage', () => {
      process.env.NODE_ENV = 'development';
      
      const prisma = require('../db').default;
      const globalForPrisma = global as unknown as { prisma: PrismaClient };
      
      expect(globalForPrisma.prisma).toBeDefined();
    });

    it('should not interfere with other global properties', () => {
      process.env.NODE_ENV = 'development';
      
      // Add some arbitrary global properties
      (global as any).someOtherProperty = 'test';
      
      const prisma = require('../db').default;
      
      expect((global as any).someOtherProperty).toBe('test');
      expect((global as any).prisma).toBeDefined();
    });
  });

  describe('Module Export', () => {
    it('should export Prisma client as default export', () => {
      process.env.NODE_ENV = 'development';
      
      const dbModule = require('../db');
      
      expect(dbModule.default).toBeDefined();
      expect(dbModule.default).toBeInstanceOf(Object);
    });

    it('should allow destructuring imports', () => {
      process.env.NODE_ENV = 'development';
      
      const { default: prisma } = require('../db');
      
      expect(prisma).toBeDefined();
    });
  });

  describe('Connection Management', () => {
    it('should provide access to connection methods', () => {
      process.env.NODE_ENV = 'development';
      
      const prisma = require('../db').default;
      
      expect(prisma).toHaveProperty('$connect');
      expect(prisma).toHaveProperty('$disconnect');
    });

    it('should create a fresh client instance when global is cleared', () => {
      process.env.NODE_ENV = 'development';
      
      // First import creates and caches
      require('../db').default;
      const callCount1 = (PrismaClient as jest.Mock).mock.calls.length;
      
      // Clear the global cache
      delete (global as any).prisma;
      jest.resetModules();
      jest.clearAllMocks();
      
      // Second import should create new instance
      require('../db').default;
      const callCount2 = (PrismaClient as jest.Mock).mock.calls.length;
      
      expect(callCount2).toBeGreaterThan(0);
    });
  });

  describe('Error Handling', () => {
    it('should handle PrismaClient constructor without throwing', () => {
      process.env.NODE_ENV = 'development';
      
      expect(() => {
        const prisma = require('../db').default;
        expect(prisma).toBeDefined();
      }).not.toThrow();
    });

    it('should maintain instance even if accessed multiple times rapidly', () => {
      process.env.NODE_ENV = 'development';
      
      const instances = [];
      for (let i = 0; i < 5; i++) {
        jest.resetModules();
        if (i > 0) {
          (global as any).prisma = instances[0];
        }
        instances.push(require('../db').default);
      }
      
      // All instances after the first should be the same
      for (let i = 1; i < instances.length; i++) {
        expect(instances[i]).toBe(instances[0]);
      }
    });
  });

  describe('Type Safety', () => {
    it('should export a properly typed PrismaClient instance', () => {
      process.env.NODE_ENV = 'development';
      
      const prisma = require('../db').default;
      
      // Verify type structure matches PrismaClient
      expect(typeof prisma).toBe('object');
      expect(prisma).not.toBeNull();
    });
  });
});