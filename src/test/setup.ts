// Vitest setup file for global test lifecycle hooks, polyfills and custom matchers
import "@testing-library/jest-dom";
import "./mocks/chrome";
import { beforeAll, afterEach, afterAll } from "vitest";

beforeAll(() => {
  // TODO: Setup global mocks or start MSW server
});

afterEach(() => {
  // TODO: Reset mocks/handlers
});

afterAll(() => {
  // TODO: Clean up resources
});
