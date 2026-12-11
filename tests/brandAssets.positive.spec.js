const { test, expect } = require('../fixtures/auth.fixture');
const { BrandAssetsPage } = require('../pages/BrandAssetsPage');

function requiredEnv(name) {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

async function openGenerateAssets(authenticatedPage) {
  const brandAssetsPage = new BrandAssetsPage(authenticatedPage);

  await brandAssetsPage.openBrandAssets();
  await brandAssetsPage.selectBrand(requiredEnv('BRAND_ASSET_BRAND'));
  await brandAssetsPage.openGenerateCreativeKit();

  const url = new URL(authenticatedPage.url());
  expect(url.pathname.replace(/\/$/, '')).toBe('/brand-assets/generate');

  const brandId = url.searchParams.get('brandId');
  expect(brandId, 'Generate assets URL should include a brandId').toBeTruthy();

  const expectedBrandId = process.env.BRAND_ASSET_BRAND_ID?.trim();
  if (expectedBrandId) {
    expect(brandId, 'Generate assets should open for the intended brand').toBe(
      expectedBrandId
    );
  }

  return brandAssetsPage;
}

test.describe('Redington Brand Assets — Positive Cases', () => {
  test('BAS-P-001: Brand Assets library loads', async ({
    authenticatedPage
  }) => {
    const brandAssetsPage = new BrandAssetsPage(authenticatedPage);

    await brandAssetsPage.openBrandAssets();
    await brandAssetsPage.verifyLibraryControls();
    await expect(brandAssetsPage.generateNewButton).toBeVisible();
  });

  test('BAS-P-002 to BAS-P-005: select brand and verify asset filters and search', async ({
    authenticatedPage
  }) => {
    const brandAssetsPage = new BrandAssetsPage(authenticatedPage);
    const brandName = requiredEnv('BRAND_ASSET_BRAND');
    const searchText = process.env.BRAND_ASSET_SEARCH?.trim() || brandName;

    await brandAssetsPage.openBrandAssets();
    await brandAssetsPage.selectBrand(brandName);
    await brandAssetsPage.verifyAssetFilters();
    await brandAssetsPage.verifyAssetSearch(searchText);
    await brandAssetsPage.verifyAssetLibraryState();
  });

  test('BAS-P-006 to BAS-P-012: verify legacy Creative Brief configuration', () => {
    test.fixme(
      true,
      'The old Creative Brief form is not visible on Generate assets. Confirm the current configuration workflow.'
    );
  });

  test('BAS-P-013 to BAS-P-017: verify legacy Kit Review and push controls', () => {
    test.fixme(
      true,
      'The old Kit Review and push panel is not visible on Generate assets. Confirm the current review and push workflow.'
    );
  });

  test('BAS-P-018: open Generate assets and verify the Mavic studio', async ({
    authenticatedPage
  }) => {
    test.setTimeout(120_000);

    const brandAssetsPage = await openGenerateAssets(authenticatedPage);
    await brandAssetsPage.verifyEmbeddedStudio();

    // Do not submit a prompt or trigger AI generation.
  });

  test('BAS-P-019: verify the Generated assets section and Refresh control', async ({
    authenticatedPage
  }) => {
    test.setTimeout(90_000);

    const brandAssetsPage = await openGenerateAssets(authenticatedPage);

    await expect(brandAssetsPage.generatedAssetsTitle).toBeVisible();
    await expect(brandAssetsPage.generatedAssetsDescription).toBeVisible();
    await expect(brandAssetsPage.refreshButton).toBeVisible();
    await expect(brandAssetsPage.refreshButton).toBeEnabled();

    // This list spans brands. Enable only for a confirmed empty fixture.
    if (process.env.BRAND_ASSET_EXPECT_EMPTY?.trim() === 'true') {
      await expect(brandAssetsPage.noGeneratedAssetsMessage).toBeVisible();
    }

    // Refresh availability is checked; refresh behavior is not exercised.
  });
});