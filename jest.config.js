export default {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/app'],
  testMatch: ['**/__tests__/**/*.ts', '**/?(*.)+(spec|test).ts'],
  moduleNameMapper: {
    '^@domain/(.*)$': '<rootDir>/app/domain/$1',
    '^@infrastructure/(.*)$': '<rootDir>/app/infrastructure/$1',
    '^@application/(.*)$': '<rootDir>/app/application/$1',
    '^@interface/(.*)$': '<rootDir>/app/interface/$1',
  },
  transform: {
    '^.+\\.ts$': 'ts-jest',
  },
  collectCoverageFrom: [
    'app/**/*.ts',
    '!app/**/*.d.ts',
    '!app/**/__tests__/**',
    '!app/**/*.spec.ts',
    '!app/**/*.test.ts',
  ],
};

