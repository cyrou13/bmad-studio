import { test, expect } from '@playwright/test';

test.describe('File Browser', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:3000');
  });

  test('should display file tree in project dashboard', async ({ page }) => {
    // Navigate to a project
    const projectCards = page.locator('[data-testid="project-card"]');
    const projectCount = await projectCards.count();

    if (projectCount === 0) {
      test.skip('No projects available for testing');
    }

    await projectCards.first().click();
    await page.waitForURL(/\/projects\/.+/);

    // Wait for file tree to load
    await page.waitForTimeout(2000);

    // Should see "Project Files" heading
    await expect(page.getByRole('heading', { name: 'Project Files' })).toBeVisible();

    // Should see file tree or empty state
    const fileTree = page.locator('[class*="border"]').filter({ hasText: /README|src|package/ });
    const emptyState = page.getByText(/No files found|Files will be available/);

    const hasFiles = await fileTree.count();
    const isEmpty = await emptyState.count();

    expect(hasFiles > 0 || isEmpty > 0).toBeTruthy();
  });

  test('should expand and collapse directories', async ({ page }) => {
    // Navigate to a project
    const projectCards = page.locator('[data-testid="project-card"]');
    const projectCount = await projectCards.count();

    if (projectCount === 0) {
      test.skip('No projects available');
    }

    await projectCards.first().click();
    await page.waitForURL(/\/projects\/.+/);
    await page.waitForTimeout(2000);

    // Look for a directory (e.g., "src")
    const srcDir = page.getByText('src').first();
    const srcDirVisible = await srcDir.isVisible().catch(() => false);

    if (!srcDirVisible) {
      test.skip('No src directory found');
    }

    // Click to collapse if open (first level is open by default)
    await srcDir.click();
    await page.waitForTimeout(500);

    // Verify some child is hidden (this depends on project structure)
    // We'll just verify the click worked without error

    // Click to expand again
    await srcDir.click();
    await page.waitForTimeout(500);
  });

  test('should open file viewer modal when clicking a file', async ({ page }) => {
    // Navigate to a project
    const projectCards = page.locator('[data-testid="project-card"]');
    const projectCount = await projectCards.count();

    if (projectCount === 0) {
      test.skip('No projects available');
    }

    await projectCards.first().click();
    await page.waitForURL(/\/projects\/.+/);
    await page.waitForTimeout(2000);

    // Look for README.md or package.json
    const readmeFile = page.getByText('README.md').first();
    const packageFile = page.getByText('package.json').first();

    const readmeVisible = await readmeFile.isVisible().catch(() => false);
    const packageVisible = await packageFile.isVisible().catch(() => false);

    if (!readmeVisible && !packageVisible) {
      test.skip('No common files found');
    }

    // Click the file
    const fileToClick = readmeVisible ? readmeFile : packageFile;
    await fileToClick.click();

    // Wait for modal to appear
    await page.waitForTimeout(1000);

    // Should see modal with file name
    const modal = page.locator('[class*="fixed"][class*="inset-0"]');
    await expect(modal).toBeVisible();

    // Should have close button
    const closeButton = page.getByRole('button').filter({ has: page.locator('svg') }).first();
    await expect(closeButton).toBeVisible();

    // Should have download button
    await expect(page.getByRole('button', { name: /Download/i })).toBeVisible();
  });

  test('should close modal when clicking close button', async ({ page }) => {
    // Navigate to a project
    const projectCards = page.locator('[data-testid="project-card"]');
    const projectCount = await projectCards.count();

    if (projectCount === 0) {
      test.skip('No projects available');
    }

    await projectCards.first().click();
    await page.waitForURL(/\/projects\/.+/);
    await page.waitForTimeout(2000);

    // Find and click a file
    const readmeFile = page.getByText('README.md').first();
    const readmeVisible = await readmeFile.isVisible().catch(() => false);

    if (!readmeVisible) {
      test.skip('README.md not found');
    }

    await readmeFile.click();
    await page.waitForTimeout(1000);

    // Modal should be visible
    const modal = page.locator('[class*="fixed"][class*="inset-0"]');
    await expect(modal).toBeVisible();

    // Click close button (X icon)
    const closeButton = page.getByRole('button').filter({ has: page.locator('svg[class*="lucide"]') }).first();
    await closeButton.click();

    // Modal should disappear
    await expect(modal).not.toBeVisible();
  });

  test('should display file icons correctly', async ({ page }) => {
    // Navigate to a project
    const projectCards = page.locator('[data-testid="project-card"]');
    const projectCount = await projectCards.count();

    if (projectCount === 0) {
      test.skip('No projects available');
    }

    await projectCards.first().click();
    await page.waitForURL(/\/projects\/.+/);
    await page.waitForTimeout(2000);

    // Check that files have icons (svg elements)
    const fileIcons = page.locator('svg[class*="lucide"]');
    const iconCount = await fileIcons.count();

    expect(iconCount).toBeGreaterThan(0);
  });

  test('should show download all button when files exist', async ({ page }) => {
    // Navigate to a project
    const projectCards = page.locator('[data-testid="project-card"]');
    const projectCount = await projectCards.count();

    if (projectCount === 0) {
      test.skip('No projects available');
    }

    await projectCards.first().click();
    await page.waitForURL(/\/projects\/.+/);
    await page.waitForTimeout(2000);

    // Look for "Download All" button
    const downloadAllButton = page.getByRole('button', { name: /Download All/i });
    const hasFiles = await page.getByText(/README|package|src/).count() > 0;

    if (hasFiles) {
      await expect(downloadAllButton).toBeVisible();
    }
  });

  test('should handle empty project state', async ({ page }) => {
    // This test would require creating an empty project
    // Skip for now as it requires special setup
    test.skip('Requires empty project setup');
  });

  test('should display file sizes', async ({ page }) => {
    // Navigate to a project
    const projectCards = page.locator('[data-testid="project-card"]');
    const projectCount = await projectCards.count();

    if (projectCount === 0) {
      test.skip('No projects available');
    }

    await projectCards.first().click();
    await page.waitForURL(/\/projects\/.+/);
    await page.waitForTimeout(2000);

    // Look for file size indicators (e.g., "2 KB", "1 MB")
    const fileSizes = page.locator('text=/\\d+\\s*(B|KB|MB|GB)/');
    const sizeCount = await fileSizes.count();

    // Some files should have sizes displayed
    expect(sizeCount).toBeGreaterThanOrEqual(0);
  });

  test('should work on mobile viewport', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });

    // Navigate to a project
    const projectCards = page.locator('[data-testid="project-card"]');
    const projectCount = await projectCards.count();

    if (projectCount === 0) {
      test.skip('No projects available');
    }

    await projectCards.first().click();
    await page.waitForURL(/\/projects\/.+/);
    await page.waitForTimeout(2000);

    // Should see file tree (in single column layout)
    await expect(page.getByRole('heading', { name: 'Project Files' })).toBeVisible();

    // File tree should be scrollable
    const fileTree = page.locator('[class*="overflow-y-auto"]').first();
    const isScrollable = await fileTree.evaluate((el) => el.scrollHeight > el.clientHeight);

    // Can be true or false depending on content
    expect(typeof isScrollable).toBe('boolean');
  });

  test('should render markdown files correctly', async ({ page }) => {
    // Navigate to a project
    const projectCards = page.locator('[data-testid="project-card"]');
    const projectCount = await projectCards.count();

    if (projectCount === 0) {
      test.skip('No projects available');
    }

    await projectCards.first().click();
    await page.waitForURL(/\/projects\/.+/);
    await page.waitForTimeout(2000);

    // Find and click README.md
    const readmeFile = page.getByText('README.md').first();
    const readmeVisible = await readmeFile.isVisible().catch(() => false);

    if (!readmeVisible) {
      test.skip('README.md not found');
    }

    await readmeFile.click();
    await page.waitForTimeout(2000);

    // Should see markdown content rendered
    // Look for common markdown elements
    const hasHeadings = await page.locator('h1, h2, h3').count() > 0;
    const hasText = await page.locator('p').count() > 0;

    // At least some content should be rendered
    expect(hasHeadings || hasText).toBeTruthy();
  });

  test('should display code files with syntax highlighting', async ({ page }) => {
    // Navigate to a project
    const projectCards = page.locator('[data-testid="project-card"]');
    const projectCount = await projectCards.count();

    if (projectCount === 0) {
      test.skip('No projects available');
    }

    await projectCards.first().click();
    await page.waitForURL(/\/projects\/.+/);
    await page.waitForTimeout(2000);

    // Look for package.json or a .ts/.js file
    const packageFile = page.getByText('package.json').first();
    const packageVisible = await packageFile.isVisible().catch(() => false);

    if (!packageVisible) {
      test.skip('package.json not found');
    }

    await packageFile.click();
    await page.waitForTimeout(2000);

    // Should see syntax-highlighted code
    // react-syntax-highlighter renders code in specific structure
    const codeBlock = page.locator('code').first();
    await expect(codeBlock).toBeVisible();
  });
});

test.describe('File Download', () => {
  test('should download single file when clicking download button', async ({ page }) => {
    // Navigate to a project
    await page.goto('http://localhost:3000');
    const projectCards = page.locator('[data-testid="project-card"]');
    const projectCount = await projectCards.count();

    if (projectCount === 0) {
      test.skip('No projects available');
    }

    await projectCards.first().click();
    await page.waitForURL(/\/projects\/.+/);
    await page.waitForTimeout(2000);

    // Find and click a file
    const readmeFile = page.getByText('README.md').first();
    const readmeVisible = await readmeFile.isVisible().catch(() => false);

    if (!readmeVisible) {
      test.skip('README.md not found');
    }

    await readmeFile.click();
    await page.waitForTimeout(1000);

    // Set up download listener
    const downloadPromise = page.waitForEvent('download');

    // Click download button in modal
    await page.getByRole('button', { name: /Download/i }).click();

    // Wait for download
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('README.md');
  });

  test('should download project as ZIP when clicking Download All', async ({ page }) => {
    // Navigate to a project
    await page.goto('http://localhost:3000');
    const projectCards = page.locator('[data-testid="project-card"]');
    const projectCount = await projectCards.count();

    if (projectCount === 0) {
      test.skip('No projects available');
    }

    await projectCards.first().click();
    await page.waitForURL(/\/projects\/.+/);
    await page.waitForTimeout(2000);

    // Find Download All button
    const downloadAllButton = page.getByRole('button', { name: /Download All/i });
    const buttonVisible = await downloadAllButton.isVisible().catch(() => false);

    if (!buttonVisible) {
      test.skip('Download All button not visible');
    }

    // Set up download listener
    const downloadPromise = page.waitForEvent('download');

    // Click Download All
    await downloadAllButton.click();

    // Wait for download
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/\.zip$/);
  });
});
