import assert from "node:assert/strict";

const baseUrl = process.argv[2];
assert.ok(baseUrl, "Usage: node tests/api-smoke.mjs <base-url>");

const email = `smoke-${Date.now()}@example.com`;
const password = "SmokePass123!";

const registerResponse = await fetch(`${baseUrl}/api/auth/register`, {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ name: "Smoke Test", email, password }),
});
assert.equal(registerResponse.status, 201);

const loginResponse = await fetch(`${baseUrl}/api/auth/login`, {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ email, password }),
});
assert.equal(loginResponse.status, 200);

const sessionCookie = loginResponse.headers.get("set-cookie")?.split(";")[0];
assert.ok(sessionCookie, "Login response did not set a session cookie");

const noteHeaders = {
  "content-type": "application/json",
  cookie: sessionCookie,
  origin: baseUrl,
};

const malformedResponse = await fetch(`${baseUrl}/api/notes`, {
  method: "POST",
  headers: noteHeaders,
  body: "{",
});
assert.equal(malformedResponse.status, 400);

const createResponses = await Promise.all(
  Array.from({ length: 12 }, (_, index) =>
    fetch(`${baseUrl}/api/notes`, {
      method: "POST",
      headers: noteHeaders,
      body: JSON.stringify({ title: `Ghi chú ${index}`, content: `Nội dung ${index}` }),
    }),
  ),
);
assert.ok(createResponses.every((response) => response.status === 201));

const createdNotes = await Promise.all(createResponses.map((response) => response.json()));
assert.equal(new Set(createdNotes.map((note) => note.id)).size, 12);

const listResponse = await fetch(`${baseUrl}/api/notes`, {
  headers: { cookie: sessionCookie },
});
assert.equal(listResponse.status, 200);
assert.equal((await listResponse.json()).length, 12);

const blockedEmail = `blocked-${Date.now()}@example.com`;
for (let attempt = 0; attempt < 5; attempt += 1) {
  const response = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: blockedEmail, password: "incorrect" }),
  });
  assert.equal(response.status, 401);
}

const limitedResponse = await fetch(`${baseUrl}/api/auth/login`, {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ email: blockedEmail, password: "incorrect" }),
});
assert.equal(limitedResponse.status, 429);
assert.ok(limitedResponse.headers.get("retry-after"));

console.log("API smoke test passed: auth, malformed JSON, concurrent writes, and rate limiting.");
