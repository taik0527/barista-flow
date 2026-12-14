import { expect, it } from "vitest";

import { loginSchema } from "./login-schema";

it("メールアドレスとパスワードを検証する", () => {
  expect(
    loginSchema.safeParse({
      email: "barista@example.com",
      password: "password",
    }).success,
  ).toBe(true);

  expect(
    loginSchema.safeParse({ email: "invalid", password: "password" }).success,
  ).toBe(false);

  expect(
    loginSchema.safeParse({ email: "barista@example.com", password: "" })
      .success,
  ).toBe(false);

  expect(loginSchema.safeParse({ email: null, password: null }).success).toBe(
    false,
  );
});
