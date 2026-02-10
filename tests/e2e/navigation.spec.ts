import { test, expect } from '@playwright/test';

test.describe('Navigation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:3000');
  });

  test('should navigate from home to project and back', async ({ page }) => {
    // Start at home page
    await expect(page).toHaveURL('/');
    await expect(page.locator('h1')).toContainText('Projects');

    // Check if there are projects, if not create one
    const projectCards = page.locator('[data-testid="project-card"]');
    const projectCount = await projectCards.count();

    let projectId: string;

    if (projectCount === 0) {
      // Create a test project
      await page.click('button:has-text("New Project")');
      await page.fill('input[name="name"]', 'Test Navigation Project');
      await page.fill('textarea[name="description"]', 'Test project for navigation');
      await page.fill('input[name="path"]', '/tmp/test-nav-project');
      await page.click('button:has-text("Create Project")');
      await page.waitForURL(/\/projects\/.+/);
      projectId = page.url().split('/').pop() || '';
    } else {
      // Click first project
      await projectCards.first().click();
      await page.waitForURL(/\/projects\/.+/);
      projectId = page.url().split('/').pop() || '';
    }

    // Should be on project page
    expect(page.url()).toContain(`/projects/${projectId}`);

    // Navigate back using breadcrumb
    await page.click('a:has-text("Projects")');
    await expect(page).toHaveURL('/');
  });

  test('should navigate through sidebar', async ({ page }) => {
    // Desktop only test
    await page.setViewportSize({ width: 1280, height: 720 });

    // Click Projects in sidebar
    await page.click('aside a:has-text("Projects")');
    await expect(page).toHaveURL('/');

    // Sidebar should highlight active page
    const activeLink = page.locator('aside a.bg-primary');
    await expect(activeLink).toContainText('Projects');
  });

  test('should navigate back from project using back button', async ({ page }) => {
    // Create or find a project
    const projectCards = page.locator('[data-testid="project-card"]');
    const projectCount = await projectCards.count();

    if (projectCount > 0) {
      await projectCards.first().click();
      await page.waitForURL(/\/projects\/.+/);

      // Click back button (ArrowLeft icon button)
      await page.click('button:has([aria-label="ArrowLeft"])');
      await expect(page).toHaveURL('/');
    }
  });

  test('should navigate to agent session and back', async ({ page }) => {
    // Navigate to a project with agents
    const projectCards = page.locator('[data-testid="project-card"]');
    const projectCount = await projectCards.count();

    if (projectCount > 0) {
      await projectCards.first().click();
      await page.waitForURL(/\/projects\/.+/);
      const projectId = page.url().split('/').pop() || '';

      // Wait for agents to load
      await page.waitForTimeout(2000);

      // Check if there are agents
      const launchButtons = page.locator('button:has-text("Launch")');
      const agentCount = await launchButtons.count();

      if (agentCount > 0) {
        // Click first Launch button
        await launchButtons.first().click();

        // Should navigate to agent session page
        await page.waitForURL(/\/projects\/.+\/agents\/.+/, { timeout: 10000 });

        // Wait for session to initialize
        await page.waitForTimeout(3000);

        // Should see session interface
        await expect(page.locator('text=Ready')).toBeVisible({ timeout: 10000 });

        // Navigate back using toolbar back button
        await page.click('button:has([class*="ArrowLeft"])');
        await expect(page).toHaveURL(`/projects/${projectId}`);
      }
    }
  });

  test('should handle breadcrumb navigation correctly', async ({ page }) => {
    const projectCards = page.locator('[data-testid="project-card"]');
    const projectCount = await projectCards.count();

    if (projectCount > 0) {
      await projectCards.first().click();
      await page.waitForURL(/\/projects\/.+/);

      // Breadcrumb should show: Projects > [project-id]
      const breadcrumb = page.locator('nav a:has-text("Projects")');
      await expect(breadcrumb).toBeVisible();

      // Wait for agents
      await page.waitForTimeout(2000);

      const launchButtons = page.locator('button:has-text("Launch")');
      const agentCount = await launchButtons.count();

      if (agentCount > 0) {
        await launchButtons.first().click();
        await page.waitForURL(/\/projects\/.+\/agents\/.+/, { timeout: 10000 });

        // Wait for breadcrumb to update
        await page.waitForTimeout(1000);

        // Breadcrumb should show: Projects > [id] > Agent > [agent-name]
        const breadcrumbLinks = page.locator('nav a');
        const linkCount = await breadcrumbLinks.count();
        expect(linkCount).toBeGreaterThanOrEqual(1);

        // Click Projects in breadcrumb
        await page.click('nav a:has-text("Projects")');
        await expect(page).toHaveURL('/');
      }
    }
  });

  test('should navigate on mobile', async ({ page }) => {
    // Mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });

    // Open mobile menu
    await page.click('button[aria-label="Toggle menu"]');

    // Wait for menu to open
    await page.waitForTimeout(500);

    // Click Projects in mobile nav
    await page.click('aside a:has-text("Projects")');

    // Should navigate to home
    await expect(page).toHaveURL('/');

    // Menu should close automatically
    await page.waitForTimeout(500);
    const mobileNav = page.locator('aside.fixed');
    await expect(mobileNav).not.toBeVisible();
  });

  test('should resume session from project page', async ({ page }) => {
    const projectCards = page.locator('[data-testid="project-card"]');
    const projectCount = await projectCards.count();

    if (projectCount > 0) {
      await projectCards.first().click();
      await page.waitForURL(/\/projects\/.+/);
      const projectId = page.url().split('/').pop() || '';

      // Wait for sessions to load
      await page.waitForTimeout(2000);

      // Check if there are sessions with Resume button
      const resumeButtons = page.locator('button:has-text("Resume")');
      const sessionCount = await resumeButtons.count();

      if (sessionCount > 0) {
        // Click first Resume button
        await resumeButtons.first().click();

        // Should navigate to session page
        await page.waitForURL(/\/projects\/.+\/sessions\/.+/, { timeout: 10000 });

        // Wait for session to load
        await page.waitForTimeout(2000);

        // Navigate back
        await page.click('button:has([class*="ArrowLeft"])');
        await expect(page).toHaveURL(`/projects/${projectId}`);
      }
    }
  });
});
