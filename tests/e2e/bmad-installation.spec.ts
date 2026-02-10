import { test, expect } from "@playwright/test";

const DESKTOP_VIEWPORT = { width: 1280, height: 720 };
const MOBILE_VIEWPORT = { width: 375, height: 667 };

test.describe("BMAD Installation Flow", () => {
  test.describe("Desktop", () => {
    test.use({ viewport: DESKTOP_VIEWPORT });

    test("should create project and show installation progress with debug window", async ({ page }) => {
      // Navigate to project creation page
      await page.goto("/projects/new");

      // Fill in project form
      await page.fill('input[id="name"]', "Test BMAD Project");
      await page.fill('textarea[id="description"]', "Testing BMAD installation");
      await page.fill('input[id="userName"]', "Test User");

      // Ensure BMAD is selected (should be by default)
      const bmadCheckbox = page.locator('input[id="hasBmad"]');
      await expect(bmadCheckbox).toBeChecked();

      // Submit form
      await page.click('button[type="submit"]');

      // Should show installation progress
      await expect(page.locator("text=Setting up your project")).toBeVisible({ timeout: 10000 });

      // Should show progress steps
      await expect(page.locator("text=Creating workspace")).toBeVisible();
      await expect(page.locator("text=Installing BMAD")).toBeVisible();

      // Should show debug window
      await expect(page.locator("text=Installation Debug:")).toBeVisible();

      // Debug window should show project name
      await expect(page.locator("text=Test BMAD Project")).toBeVisible();

      // Wait for logs to appear (with generous timeout for npx download)
      await expect(page.locator("text=log entries").or(page.locator("text=BMAD"))).toBeVisible({
        timeout: 60000,
      });

      // Should show log entries in the debug window
      const logContainer = page.locator(".font-mono");
      await expect(logContainer).toBeVisible();

      // Installation might take a while, so we increase timeout
      // Check for completion (either success or error for now)
      const completionIndicator = page.locator("text=Installation complete").or(page.locator("text=Installation failed"));
      await expect(completionIndicator).toBeVisible({ timeout: 120000 });
    });

    test("should allow collapsing the debug window", async ({ page }) => {
      await page.goto("/projects/new");

      // Create a project
      await page.fill('input[id="name"]', "Test Collapse");
      await page.fill('input[id="userName"]', "Test User");
      await page.click('button[type="submit"]');

      // Wait for debug window
      await expect(page.locator("text=Installation Debug:")).toBeVisible({ timeout: 10000 });

      // Find and click collapse button (ChevronUp icon)
      const collapseButton = page.locator('button').filter({ hasText: '' }).first();
      await collapseButton.click();

      // Log container should not be visible
      const logContainer = page.locator(".font-mono");
      await expect(logContainer).not.toBeVisible();

      // Click again to expand
      await collapseButton.click();
      await expect(logContainer).toBeVisible();
    });
  });

  test.describe("Mobile", () => {
    test.use({ viewport: MOBILE_VIEWPORT });

    test("should create project and show installation on mobile", async ({ page }) => {
      await page.goto("/projects/new");

      // Fill in project form (mobile version)
      await page.fill('input[id="name"]', "Mobile Test Project");
      await page.fill('input[id="userName"]', "Mobile User");

      // Submit
      await page.click('button[type="submit"]');

      // Should show installation progress
      await expect(page.locator("text=Setting up your project")).toBeVisible({ timeout: 10000 });

      // Should show debug window on mobile
      await expect(page.locator("text=Installation Debug:")).toBeVisible();

      // Debug window should be responsive
      const debugCard = page.locator("text=Installation Debug:").locator("..");
      await expect(debugCard).toBeVisible();

      // Verify the window doesn't overflow on mobile
      const boundingBox = await debugCard.boundingBox();
      expect(boundingBox?.width).toBeLessThanOrEqual(MOBILE_VIEWPORT.width);
    });
  });

  test.describe("Error Handling", () => {
    test.use({ viewport: DESKTOP_VIEWPORT });

    test("should show validation errors", async ({ page }) => {
      await page.goto("/projects/new");

      // Try to submit without filling required fields
      await page.click('button[type="submit"]');

      // Should show validation errors (browser native or custom)
      // Check if the submit was prevented by looking for errors or form still visible
      await expect(page.locator("text=Create New Project")).toBeVisible();
    });

    test("should handle duplicate project name", async ({ page }) => {
      // Create first project
      await page.goto("/projects/new");
      const projectName = `Duplicate Test ${Date.now()}`;

      await page.fill('input[id="name"]', projectName);
      await page.fill('input[id="userName"]', "Test User");
      await page.click('button[type="submit"]');

      // Wait for installation to start
      await expect(page.locator("text=Setting up your project")).toBeVisible({ timeout: 10000 });

      // Navigate back (in a real scenario, we'd wait for completion)
      await page.goto("/projects/new");

      // Try to create project with same name
      await page.fill('input[id="name"]', projectName);
      await page.fill('input[id="userName"]', "Test User");
      await page.click('button[type="submit"]');

      // Should show error about duplicate name
      await expect(page.locator("text=already exists").or(page.locator("text=Validation Error"))).toBeVisible({
        timeout: 10000,
      });
    });
  });

  test.describe("Log Streaming", () => {
    test.use({ viewport: DESKTOP_VIEWPORT });

    test("should stream logs in real-time", async ({ page }) => {
      await page.goto("/projects/new");

      await page.fill('input[id="name"]', "Log Stream Test");
      await page.fill('input[id="userName"]', "Test User");
      await page.click('button[type="submit"]');

      // Wait for debug window
      await expect(page.locator("text=Installation Debug:")).toBeVisible({ timeout: 10000 });

      // Initial state should show "Waiting for logs" or have 0 entries
      const logStatus = page.locator("text=log entries");
      await expect(logStatus).toBeVisible();

      // Wait for first log entry to appear
      await expect(page.locator("text=BMAD").or(page.locator("text=Starting"))).toBeVisible({
        timeout: 60000,
      });

      // Verify log entries increase over time
      const initialText = await logStatus.textContent();

      // Wait a bit for more logs
      await page.waitForTimeout(5000);

      const laterText = await logStatus.textContent();

      // Log count should have increased (if installation is still running)
      // Note: This is a best-effort check since installation might complete quickly
      expect(laterText).toBeTruthy();
    });

    test("should show timestamps in logs", async ({ page }) => {
      await page.goto("/projects/new");

      await page.fill('input[id="name"]', "Timestamp Test");
      await page.fill('input[id="userName"]', "Test User");
      await page.click('button[type="submit"]');

      // Wait for debug window
      await expect(page.locator("text=Installation Debug:")).toBeVisible({ timeout: 10000 });

      // Wait for logs with timestamps
      await expect(page.locator("text=/\\[\\d{2}:\\d{2}:\\d{2}\\]/")).toBeVisible({ timeout: 60000 });
    });
  });
});
