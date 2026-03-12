import type { Config } from "jest";

const moduleNameMapper = {
  "^@domain/(.*)$": "<rootDir>/src/domain/$1",
  "^@application/(.*)$": "<rootDir>/src/application/$1",
  "^@infrastructure/(.*)$": "<rootDir>/src/infrastructure/$1",
  "^@di/(.*)$": "<rootDir>/src/di/$1",
  "^@api/(.*)$": "<rootDir>/src/api/$1",
  "^@ui/(.*)$": "<rootDir>/src/ui/$1",
};

const tsJestConfig = {
  tsconfig: {
    // exactOptionalPropertyTypes と noUncheckedIndexedAccess はテストでも有効
    strict: true,
    exactOptionalPropertyTypes: true,
    noUncheckedIndexedAccess: true,
    esModuleInterop: true,
    module: "commonjs",
    moduleResolution: "node",
    jsx: "react-jsx",
    baseUrl: ".",
    paths: {
      "@domain/*": ["src/domain/*"],
      "@application/*": ["src/application/*"],
      "@infrastructure/*": ["src/infrastructure/*"],
      "@di/*": ["src/di/*"],
      "@api/*": ["src/api/*"],
      "@ui/*": ["src/ui/*"],
    },
  },
};

const config: Config = {
  projects: [
    {
      displayName: "node",
      testEnvironment: "node",
      testMatch: [
        "<rootDir>/__tests__/domain/**/*.test.ts",
        "<rootDir>/__tests__/application/**/*.test.ts",
        "<rootDir>/__tests__/infrastructure/**/*.test.ts",
        "<rootDir>/__tests__/api/**/*.test.ts",
      ],
      transform: {
        "^.+\\.tsx?$": ["ts-jest", tsJestConfig],
      },
      moduleNameMapper,
    },
    {
      displayName: "jsdom",
      testEnvironment: "jsdom",
      testMatch: ["<rootDir>/__tests__/ui/**/*.test.{ts,tsx}"],
      setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
      transform: {
        "^.+\\.tsx?$": ["ts-jest", tsJestConfig],
      },
      moduleNameMapper,
    },
  ],
};

export default config;
