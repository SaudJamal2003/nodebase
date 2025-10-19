// Add custom jest matchers from jest-dom
// Learn more: https://github.com/testing-library/jest-dom

// Mock environment variables for tests
process.env.DATABASE_URL = process.env.DATABASE_URL || 'postgresql://test:test@localhost:5432/test';