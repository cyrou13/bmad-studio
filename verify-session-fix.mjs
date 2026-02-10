#!/usr/bin/env node
/**
 * Quick verification script to test session state synchronization
 * Tests that we can create multiple sessions in sequence without state conflicts
 */

const BASE_URL = "http://localhost:3000";
const PROJECT_ID = "cmlfndnxz000011a3oofx8t3r";

async function createSession(agentSlug) {
  const response = await fetch(`${BASE_URL}/api/sessions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      projectId: PROJECT_ID,
      agentSlug,
    }),
  });

  const data = await response.json();
  return { status: response.status, data };
}

async function getSession(sessionId) {
  const response = await fetch(`${BASE_URL}/api/sessions/${sessionId}`);
  return response.json();
}

async function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function test() {
  console.log("🧪 Testing session state synchronization...\n");

  // Test 1: Create first session
  console.log("1️⃣  Creating first session (bmm-dev)...");
  const result1 = await createSession("bmm-dev");
  if (result1.status !== 201) {
    console.error("❌ Failed to create first session:", result1.data);
    process.exit(1);
  }
  console.log("✅ First session created:", result1.data.session.id);

  // Wait a bit for process to start
  await wait(2000);

  // Test 2: Try to create another session immediately (should fail with 409)
  console.log("\n2️⃣  Trying to create second session while first is active...");
  const result2 = await createSession("bmm-qa");
  if (result2.status !== 409) {
    console.error("❌ Expected 409 Conflict, got:", result2.status);
    process.exit(1);
  }
  console.log("✅ Correctly rejected second session:", result2.data.error);

  // Test 3: Kill the first process manually by navigating away
  // In a real scenario, the user would close the browser tab
  // For now, we'll just wait for natural cleanup
  console.log("\n3️⃣  Waiting for process cleanup (simulating user navigation)...");
  // The process should end soon if we don't interact with it
  await wait(3000);

  // Test 4: Try creating a new session after some time
  console.log("\n4️⃣  Creating new session after cleanup...");
  const result3 = await createSession("bmm-architect");

  if (result3.status === 409) {
    console.log("⚠️  Session still active - stale session detected");
    console.log("   This is the bug we're trying to fix!");
    process.exit(1);
  } else if (result3.status === 201) {
    console.log("✅ New session created successfully:", result3.data.session.id);
  } else {
    console.error("❌ Unexpected status:", result3.status, result3.data);
    process.exit(1);
  }

  console.log("\n✨ All tests passed! Session state synchronization is working.");
}

test().catch((error) => {
  console.error("\n❌ Test failed with error:", error);
  process.exit(1);
});
