const {
  test,
  expect
} = require('@playwright/test');

const AudiencePage =
  require('../pages/AudiencePage');

test.describe(
  'Redington Audiences — Positive Cases',
  () => {
    // test.describe.configure({
    //   mode: 'serial'
    // });

    test.beforeEach(async ({ page }) => {
      const audiencePage = new AudiencePage(page);

      await audiencePage.open();
    });

    test(
      'AUD-P-001 to AUD-P-004: Audience page and saved audiences load',
      async ({ page }) => {
        const audiencePage = new AudiencePage(page);

        await audiencePage.verifyPageLoaded();
        await audiencePage.verifyAudienceMenuSelected();
        await audiencePage.verifySavedAudiencesSection();
      }
    );

    test(
  'AUD-P-005 and AUD-P-007: search and clear a saved audience',
  async ({ page }) => {
    const audiencePage = new AudiencePage(page);

    await audiencePage.selectBrandFilter('All');

    const audienceName = process.env.AUDIENCE_SAVED_NAME?.trim();
    test.skip(!audienceName, 'Set AUDIENCE_SAVED_NAME to a saved QA audience.');

    console.log(
      `Testing saved audience search with: ${audienceName}`
    );

    await audiencePage.searchSavedAudience(
      audienceName
    );

    await audiencePage.verifySavedAudienceSearchResult(
      audienceName
    );

    await audiencePage.clearSavedAudienceSearch();

    await expect(
      audiencePage.savedAudienceSearch
    ).toHaveValue('');

    console.log(
      'Saved audience search and clear verified.'
    );
  }
);

    test(
      'AUD-N-006: search for a non-existing saved audience',
      async ({ page }) => {
        const audiencePage = new AudiencePage(page);

        const invalidAudience =
          `Audience_Not_Found_${Date.now()}`;

        await audiencePage.verifyNonExistingAudienceSearch(
          invalidAudience
        );

        await audiencePage.clearSavedAudienceSearch();
      }
    );

    test(
      'AUD-P-008 to AUD-P-010: verify brand filters and saved card',
      async ({ page }) => {
        const audiencePage = new AudiencePage(page);

        await audiencePage.selectBrandFilter('All');
        await audiencePage.selectFirstAvailableBrandFilter();
        await audiencePage.verifySavedAudienceCard();
      }
    );

    test(
      'AUD-P-014 to AUD-P-016: + New Audience scrolls to targeting section',
      async ({ page }) => {
        const audiencePage = new AudiencePage(page);

        await audiencePage.clickNewAudienceAndVerifyScroll();
        await audiencePage.verifyTargetingInitialState();
        await audiencePage.verifyCompaniesModeSelected();
      }
    );

    test(
      'AUD-P-017 to AUD-P-019: switch targeting modes and verify current Company filters',
      async ({ page }) => {
        const audiencePage = new AudiencePage(page);

        await audiencePage.clickNewAudienceAndVerifyScroll();

        await audiencePage.selectTargetMode('People');

        await expect(
          audiencePage.peopleTab
        ).toBeVisible();

        await audiencePage.selectTargetMode('Companies');
        await audiencePage.verifyCompaniesModeSelected();
        await audiencePage.verifyCompanyCoreFilters();

        await audiencePage.toggleCoreFilters();

        await expect(
          audiencePage.locationControl
        ).toBeHidden();

        await audiencePage.toggleCoreFilters();

        await expect(
          audiencePage.locationControl
        ).toBeVisible({
          timeout: 15000
        });
      }
    );

    test(
      'AUD-P-020 to AUD-P-027: use searchable State, City and Company-size dropdowns',
      async ({ page }) => {
        const audiencePage = new AudiencePage(page);

        await audiencePage.clickNewAudienceAndVerifyScroll();
        await audiencePage.verifyCompanyCoreFilters();

        await expect(
          audiencePage.citiesControl
        ).toBeEnabled();

        const city = process.env.AUDIENCE_CITY?.trim() || 'Chennai';
        const state = process.env.AUDIENCE_STATE?.trim() || 'Tamil Nadu';
        const selectedCity = page.getByText(city, { exact: true }).filter({
  visible: true
});

// With the dropdown closed, the city should not be selected yet.
await expect(selectedCity).toHaveCount(0);

// The helper closes the dropdown after choosing the city.
await audiencePage.applyCityFilter(city);
await expect(selectedCity).toHaveCount(1);
await expect(selectedCity).toBeVisible();

await audiencePage.clearFiltersButton.click();
await expect(selectedCity).toHaveCount(0);
await expect(audiencePage.citiesControl).toBeEnabled();

        await audiencePage.applyStateFilter(state);

        /*
         * Replace this value if the application uses a
         * different visible Company-size option.
         */
        const sizeOption =
          process.env.AUDIENCE_COMPANY_SIZE;

       if (sizeOption) {
            await audiencePage.selectCompanySize(
                sizeOption
            );
            } else {
          console.log(
            'AUDIENCE_COMPANY_SIZE is not configured; Company-size dropdown visibility was verified without changing it.'
          );
        }

        await expect(
          audiencePage.revenueHeading
        ).toBeVisible();

        await audiencePage.clearFiltersButton.click();

        await expect(
          audiencePage.citiesControl
        ).toBeEnabled();
      }
    );

    test(
      'AUD-P-029 to AUD-P-030: search companies and verify loading state',
      async ({ page }) => {
        const audiencePage = new AudiencePage(page);

        await audiencePage.clickNewAudienceAndVerifyScroll();

        await audiencePage.applyStateFilter(
          'Tamil Nadu'
        );

        await audiencePage.startSearch();

        const loadingVisible =
          await audiencePage.loadingAudienceData
            .isVisible({
              timeout: 10000
            })
            .catch(() => false);

        if (loadingVisible) {
          await audiencePage.verifyLoadingState();
        } else {
          console.log(
            'Search completed before loading-state verification.'
          );
        }

        await audiencePage.waitForAudienceReady();
        await audiencePage.verifyCompanyResults();
      }
    );

    test(
      'AUD-P-031: cancel an in-progress audience search safely',
      async ({ page }) => {
        const audiencePage = new AudiencePage(page);

        await audiencePage.clickNewAudienceAndVerifyScroll();

        await audiencePage.applyStateFilter(
          'Tamil Nadu'
        );

        await audiencePage.startSearch();

        const cancelled =
          await audiencePage.cancelLoadingIfAvailable();

        if (!cancelled) {
          await audiencePage.waitForAudienceReady();
        }
      }
    );

    test(
      'AUD-P-032 to AUD-P-037: verify completed company results',
      async ({ page }) => {
        const audiencePage = new AudiencePage(page);

        await audiencePage.clickNewAudienceAndVerifyScroll();

        await audiencePage.applyStateFilter(
          'Tamil Nadu'
        );

        await audiencePage.applyCityFilter(
          'Chennai'
        );

        

        await audiencePage.startSearch();
        await audiencePage.waitForAudienceReady();
        await audiencePage.verifyCompanyResults();
      }
    );

    test(
      'AUD-P-038 to AUD-P-040: verify result pagination',
      async ({ page }) => {
        const audiencePage = new AudiencePage(page);

        await audiencePage.clickNewAudienceAndVerifyScroll();

        await audiencePage.applyStateFilter(
          'Tamil Nadu'
        );

        await audiencePage.startSearch();
        await audiencePage.waitForAudienceReady();
        await audiencePage.verifyPagination();
        await audiencePage.verifyFirstPagePreviousBehavior();

        const nextEnabled =
          await audiencePage.nextButton
            .isEnabled()
            .catch(() => false);

        test.skip(
          !nextEnabled,
          'Only one results page is available.'
        );

        await audiencePage.goToNextPage();
        await audiencePage.goToPreviousPage();
      }
    );

    test(
      'AUD-P-041: verify the Core filter panel scrolls',
      async ({ page }) => {
        const audiencePage = new AudiencePage(page);

        await audiencePage.clickNewAudienceAndVerifyScroll();
        await audiencePage.verifyCompanyCoreFilters();

        await audiencePage.companySizeControl
          .scrollIntoViewIfNeeded();

        await expect(
          audiencePage.companySizeControl
        ).toBeVisible();

        await audiencePage.revenueHeading
          .scrollIntoViewIfNeeded();

        await expect(
          audiencePage.revenueHeading
        ).toBeVisible();
      }
    );

    test(
      'AUD-P-042 to AUD-N-043: results persist after background loading',
      async ({ page }) => {
        const audiencePage = new AudiencePage(page);

        await audiencePage.clickNewAudienceAndVerifyScroll();

        await audiencePage.applyStateFilter(
          'Tamil Nadu'
        );

        await audiencePage.applyCityFilter(
          'Chennai'
        );

        await audiencePage.startSearch();

        const loadingVisible =
          await audiencePage.loadingAudienceData
            .isVisible({
              timeout: 5000
            })
            .catch(() => false);

        if (loadingVisible) {
          await audiencePage.dashboardMenu.click();

          await expect(
            audiencePage.audiencesMenu
          ).toBeVisible({
            timeout: 15000
          });

          await audiencePage.audiencesMenu.click();

          await expect(
            audiencePage.savedAudiencesHeading
          ).toBeVisible({
            timeout: 30000
          });
        }

        await audiencePage.waitForAudienceReady();
        await audiencePage.verifyCompanyResults();
      }
    );

    test(
      'AUD-P-044 to AUD-P-045: verify basic accessibility',
      async ({ page }) => {
        const audiencePage = new AudiencePage(page);

        await audiencePage.verifyKeyboardAccessibility();

        await expect(
          audiencePage.savedAudienceSearch
        ).toHaveAttribute(
          'placeholder',
          /Search saved lists/i
        );

        await audiencePage.clickNewAudienceAndVerifyScroll();

        await expect(
          audiencePage.searchButton
        ).toHaveAccessibleName(/Search/i);
      }
    );
  }
);
