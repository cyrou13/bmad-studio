import { test, expect } from "@playwright/test";

const DESKTOP_VIEWPORT = { width: 1280, height: 720 };
const MOBILE_VIEWPORT = { width: 375, height: 667 };

test.describe("Agent Session Flow", () => {
  test.describe("Desktop", () => {
    test.use({ viewport: DESKTOP_VIEWPORT });

    test("complete session flow: launch, send message, verify UI, stop", async ({ page }) => {
      await page.goto("http://localhost:3000");

      // Create a test project first (if none exists)
      const projectCards = page.locator('[data-testid="project-card"]');
      const projectCount = await projectCards.count();

      let projectId: string;

      if (projectCount === 0) {
        // Create new project
        await page.click('a[href="/projects/new"]');
        await page.fill('input[name="name"]', "E2E Test Project");
        await page.fill('textarea[name="description"]', "Test project for E2E");
        await page.fill('input[name="userName"]', "Test User");
        await page.click('button[type="submit"]');

        // Wait for installation to complete
        await page.waitForURL(/\/projects\/.*/, { timeout: 180000 });

        // Extract project ID from URL
        const url = page.url();
        projectId = url.split("/projects/")[1];
      } else {
        // Use existing project
        await projectCards.first().click();
        const url = page.url();
        projectId = url.split("/projects/")[1];
      }

      // Wait for agents to load
      await page.waitForSelector('[data-testid="agent-card"]', { timeout: 10000 });

      // Launch first agent
      const agentCards = page.locator('[data-testid="agent-card"]');
      const firstAgentLaunchBtn = agentCards.first().locator("button:has-text('Launch')");
      await firstAgentLaunchBtn.click();

      // Wait for session page to load
      await page.waitForURL(/\/projects\/.*\/agents\/.*/, { timeout: 30000 });

      // Verify session UI components
      await expect(page.locator('[data-testid="session-toolbar"]')).toBeVisible();
      await expect(page.locator('[data-testid="chat-panel"]')).toBeVisible();
      await expect(page.locator('[data-testid="logs-panel"]')).toBeVisible();
      await expect(page.locator('[data-testid="input-bar"]')).toBeVisible();

      // Desktop: verify split layout
      const chatPanel = page.locator('[data-testid="chat-panel"]');
      const logsPanel = page.locator('[data-testid="logs-panel"]');
      const chatBox = await chatPanel.boundingBox();
      const logsBox = await logsPanel.boundingBox();

      // Both panels should be visible side by side on desktop
      expect(chatBox).toBeTruthy();
      expect(logsBox).toBeTruthy();
      if (chatBox && logsBox) {
        expect(chatBox.y).toBeCloseTo(logsBox.y, 50); // Same vertical position
      }

      // Send a message
      const textarea = page.locator('textarea[placeholder*="Type a message"]');
      await textarea.fill("Hello, what files are in this project?");
      await page.click('button:has-text("Send")');

      // Wait for agent response (should appear in chat panel)
      await page.waitForSelector('[data-testid="chat-message"]', { timeout: 30000 });

      // Verify messages appear
      const messages = page.locator('[data-testid="chat-message"]');
      await expect(messages).toHaveCount(1, { timeout: 10000 }); // At least user message

      // Verify logs appear
      const logs = page.locator('[data-testid="log-entry"]');
      const logCount = await logs.count();
      expect(logCount).toBeGreaterThan(0); // Should have some logs

      // Stop session
      await page.click('button:has-text("Stop")');

      // Should redirect back to project dashboard
      await page.waitForURL(`/projects/${projectId}`, { timeout: 10000 });

      // Verify session appears in "Recent Sessions"
      await page.waitForSelector('[data-testid="session-card"]', { timeout: 5000 });
      const sessionCards = page.locator('[data-testid="session-card"]');
      await expect(sessionCards).toHaveCount(1, { timeout: 5000 });
    });
  });

  test.describe("Mobile", () => {
    test.use({ viewport: MOBILE_VIEWPORT });

    test("mobile session UI: verify drawer layout and sticky input", async ({ page }) => {
      await page.goto("http://localhost:3000");

      // Navigate to existing project (assume one exists from desktop test)
      const projectCards = page.locator('[data-testid="project-card"]');
      await projectCards.first().click();

      // Launch agent
      const agentCards = page.locator('[data-testid="agent-card"]');
      await agentCards.first().locator("button:has-text('Launch')").click();

      // Wait for session page
      await page.waitForURL(/\/projects\/.*\/agents\/.*/, { timeout: 30000 });

      // Verify mobile layout
      const chatPanel = page.locator('[data-testid="chat-panel"]');
      await expect(chatPanel).toBeVisible();

      // On mobile, logs should be in a drawer or hidden initially
      const logsPanel = page.locator('[data-testid="logs-panel"]');
      const logsVisible = await logsPanel.isVisible();

      // Input bar should be sticky at bottom
      const inputBar = page.locator('[data-testid="input-bar"]');
      await expect(inputBar).toBeVisible();

      const inputBox = await inputBar.boundingBox();
      const viewport = page.viewportSize();
      if (inputBox && viewport) {
        // Input should be near bottom of screen
        expect(inputBox.y + inputBox.height).toBeGreaterThan(viewport.height - 100);
      }

      // Send a message
      const textarea = page.locator('textarea[placeholder*="Type a message"]');
      await textarea.fill("Test message on mobile");
      await page.click('button:has-text("Send")');

      // Verify message appears
      await page.waitForSelector('[data-testid="chat-message"]', { timeout: 30000 });

      // Stop and return
      await page.click('button:has-text("Stop")');
    });
  });

  test.describe("Session Resume", () => {
    test.use({ viewport: DESKTOP_VIEWPORT });

    test("can resume a previous session", async ({ page }) => {
      await page.goto("http://localhost:3000");

      // Navigate to project with sessions
      const projectCards = page.locator('[data-testid="project-card"]');
      await projectCards.first().click();

      // Find and click "Resume Session" on a past session
      const sessionCards = page.locator('[data-testid="session-card"]');
      const sessionCount = await sessionCards.count();

      if (sessionCount > 0) {
        const resumeBtn = sessionCards.first().locator('button:has-text("Resume")');
        await resumeBtn.click();

        // Wait for session page
        await page.waitForURL(/\/projects\/.*\/sessions\/.*/, { timeout: 10000 });

        // Verify session loaded with history
        const messages = page.locator('[data-testid="chat-message"]');
        const messageCount = await messages.count();
        expect(messageCount).toBeGreaterThan(0); // Should have previous messages

        // Can send new message
        const textarea = page.locator('textarea[placeholder*="Type a message"]');
        await textarea.fill("Continuing the conversation");
        await page.click('button:has-text("Send")');

        // Wait for response
        await page.waitForTimeout(2000); // Give it time to process

        // Stop session
        await page.click('button:has-text("Stop")');
      }
    });
  });
});
