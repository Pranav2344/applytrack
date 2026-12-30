import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/app.js";
import { connectDB, disconnectDB } from "../src/config/db.js";
import { seedDatabase } from "../src/utils/seedData.js";

let server;
let baseUrl;
let createdId;
let createdNoteId;

before(async () => {
  process.env.NODE_ENV = "test";
  await connectDB({ useMemory: true });
  await seedDatabase({ reset: true });

  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, resolve);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}/api`;
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDB();
});

test("GET /api/health returns ok", async () => {
  const res = await fetch(`${baseUrl}/health`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.status, "ok");
});

test("GET /api/applications returns seeded applications", async () => {
  const res = await fetch(`${baseUrl}/applications`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.data.length, 5);
});

test("POST /api/applications validates input and creates a record", async () => {
  const badRes = await fetch(`${baseUrl}/applications`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ company: "" }),
  });
  assert.equal(badRes.status, 400);

  const okRes = await fetch(`${baseUrl}/applications`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      company: "Swiggy",
      role: "SDE Intern",
      location: "Bengaluru",
      type: "internship",
      status: "applied",
      priority: "high",
      salary: "₹40,000/mo",
      jobUrl: "https://careers.swiggy.com",
      followUpDate: new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10),
      initialNote: "Applied via referral link.",
    }),
  });
  assert.equal(okRes.status, 201);
  const body = await okRes.json();
  assert.equal(body.data.company, "Swiggy");
  assert.equal(body.data.notes.length, 1);
  createdId = body.data._id;
});

test("GET /api/applications filters by search and status", async () => {
  const res = await fetch(`${baseUrl}/applications?search=Swiggy&status=applied`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.data.length, 1);
  assert.equal(body.data[0]._id, createdId);
});

test("PATCH /api/applications/:id updates stage to interview", async () => {
  const res = await fetch(`${baseUrl}/applications/${createdId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status: "interview" }),
  });
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.data.status, "interview");
});

test("POST and DELETE note lifecycle works", async () => {
  const addRes = await fetch(`${baseUrl}/applications/${createdId}/notes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: "Technical round scheduled for Friday." }),
  });
  assert.equal(addRes.status, 201);
  const addBody = await addRes.json();
  assert.equal(addBody.data.notes.length, 2);
  createdNoteId = addBody.data.notes[1]._id;

  const delRes = await fetch(
    `${baseUrl}/applications/${createdId}/notes/${createdNoteId}`,
    { method: "DELETE" }
  );
  assert.equal(delRes.status, 200);
  const delBody = await delRes.json();
  assert.equal(delBody.data.notes.length, 1);
});

test("GET /api/applications/summary computes counts and reminders", async () => {
  const res = await fetch(`${baseUrl}/applications/summary`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.data.total, 6);
  assert.ok(body.data.activePipeline >= 2);
  assert.ok(body.data.upcomingFollowUps.length >= 1);
});

test("DELETE /api/applications/:id deletes the application", async () => {
  const res = await fetch(`${baseUrl}/applications/${createdId}`, {
    method: "DELETE",
  });
  assert.equal(res.status, 200);
});
