const { expect } = require('@playwright/test');

class AudiencePage {
  constructor(page) {
    this.page = page;

    // Login
    this.emailInput = page
      .getByLabel(/email/i)
      .or(page.locator('input[type="email"], input[name="email"]'))
      .first();

    this.passwordInput = page
      .getByLabel(/password/i)
      .or(page.locator('input[type="password"], input[name="password"]'))
      .first();

    this.loginButton = page
      .getByRole('button', {
        name: /login|log in|sign in/i
      })
      .first();

    // Navigation
    this.audiencesMenu = page
      .getByText('Audiences', {
        exact: true
      })
      .first();

    this.dashboardMenu = page
      .getByText('Dashboard', {
        exact: true
      })
      .first();

    // Audience page
    this.pageHeading = page
      .getByText('Audiences', {
        exact: true
      })
      .last();

    this.pageDescription = page.getByText(
      /Audiences are saved to the brand and reused/i
    );

    this.skipForNowButton = page.getByRole('button', {
      name: /Skip for now/i
    });

    // Saved audiences
    this.savedAudiencesHeading = page
      .getByText('Saved audiences', {
        exact: true
      })
      .first();

    this.savedAudiencesDescription = page.getByText(
      /Across all brands.*campaign can only use its own brand/i
    );

    this.newAudienceButton = page.getByRole('button', {
      name: /New audience/i
    });

    this.savedAudienceSearch = page.getByPlaceholder(
      /Search saved lists/i
    );

    this.allBrandFilter = page
      .getByText('All', {
        exact: true
      })
      .first();

    this.addPeopleButtons = page.getByRole('button', {
      name: /Add people/i
    });

    this.editButtons = page.getByRole('button', {
      name: /^Edit$/i
    });

    this.duplicateButtons = page.getByRole('button', {
      name: /^Duplicate$/i
    });

    // Targeting
    this.targetingHeading = page
      .getByText('Who are you targeting?', {
        exact: true
      })
      .first();

    this.targetingDescription = page.getByText(
      /Searching is free.*only pay to reveal contacts/i
    );

    this.companiesTab = page.getByRole('button', {
      name: 'Companies',
      exact: true
    });

    this.peopleTab = page.getByRole('button', {
      name: 'People',
      exact: true
    });

    this.searchButton = page.getByRole('button', {
      name: /^Search$/i
    });

    this.searchingButton = page.getByRole('button', {
      name: /Searching/i
    });

    this.cancelLoadingButton = page.getByRole('button', {
      name: /Cancel loading/i
    });

    this.clearFiltersButton = page.getByRole('button', {
      name: /Clear filters/i
    });

    // Current Core section
    this.coreFiltersHeading = page
      .getByText(/^Core$/i)
      .first();

    /*
     * All these controls are searchable dropdowns.
     */
    this.locationControl = page.getByPlaceholder(
      /Select location/i
    );

    this.statesControl = page.getByPlaceholder(
      /Select state$/i
    );

   this.citiesControl = page
  .getByLabel(/^Cities?$/i)
  .or(
    page.getByPlaceholder(
      /Select state first|Select cit(?:y|ies)/i
    )
  )
  .first();

    this.companySizeControl = page.getByPlaceholder(
      /Select company size/i
    );

    this.revenueHeading = page
      .getByText(/^Revenue$/i)
      .first();

    this.revenueUnder1M = page
      .getByText(/\$1.*\$1M/i)
      .first();

    this.revenue1MTo10M = page
      .getByText(/\$1M.*\$10M/i)
      .first();

    this.revenue10MTo100M = page
      .getByText(/\$10M.*\$100M/i)
      .first();

    // Results/loading
    this.searchMatchesHeading = page.getByText(
      /Search to see matches/i
    );

    this.initialResultsMessage = page.getByText(
      /Results appear here after you search/i
    );

    this.loadingAudienceData = page
      .getByText(/Loading audience data/i)
      .first();

    this.pendingStatus = page
      .getByText(/^Pending$/i)
      .first();

    this.audienceReadyMessage = page
      .getByText(/Audience ready/i)
      .first();

    this.companyMatchHeading = page
      .getByText(/[\d,]+ companies match/i)
      .first();

    // Result columns
    this.companyColumn = page
      .getByText(/^Company$/i)
      .first();

    this.industryColumn = page
      .getByText(/^Industry$/i)
      .first();

    this.sizeColumn = page
      .getByText(/^Size$/i)
      .first();

    this.locationColumn = page
      .getByText(/^Location$/i)
      .first();

    this.peopleColumn = page
      .getByText(/^People$/i)
      .first();

    // Pagination
    this.previousButton = page.getByRole('button', {
      name: /Previous/i
    });

    this.nextButton = page.getByRole('button', {
      name: /^Next$/i
    });

    this.pageIndicator = page.getByText(
      /Page\s+\d+\s+of\s+\d+/i
    );
  }

  escapeRegExp(value) {
    return String(value).replace(
      /[.*+?^${}()|[\]\\]/g,
      '\\$&'
    );
  }

  async loginIfRequired() {
    const onLoginPage =
      /\/login(?:\/|$|\?)/i.test(this.page.url()) ||
      await this.passwordInput.isVisible().catch(() => false);

    if (!onLoginPage) {
      console.log('Authenticated session is already available.');
      return;
    }

    console.log('Login page detected. Logging in...');

    const email =
      process.env.REDINGTON_EMAIL ||
      process.env.TEST_EMAIL ||
      process.env.LOGIN_EMAIL ||
      process.env.USER_EMAIL ||
      process.env.EMAIL;

    const password =
      process.env.REDINGTON_PASSWORD ||
      process.env.TEST_PASSWORD ||
      process.env.LOGIN_PASSWORD ||
      process.env.USER_PASSWORD ||
      process.env.PASSWORD;

    if (!email || !password) {
      throw new Error(
        'Redington login credentials were not found in .env.'
      );
    }

    await expect(this.emailInput).toBeVisible({
      timeout: 20000
    });

    await expect(this.passwordInput).toBeVisible({
      timeout: 20000
    });

    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);

    await expect(this.loginButton).toBeEnabled();
    await this.loginButton.click();

    await expect
      .poll(
        () => !/\/login(?:\/|$|\?)/i.test(this.page.url()),
        {
          message: 'Login did not leave the Login page.',
          timeout: 30000
        }
      )
      .toBe(true);

    console.log('Redington login completed.');
    console.log(`URL after login: ${this.page.url()}`);
  }

  async open() {
    console.log('Opening Audience page...');

    await this.page.goto('/', {
      waitUntil: 'domcontentloaded'
    });

    console.log(`Initial URL: ${this.page.url()}`);

    await this.loginIfRequired();

    await expect(this.audiencesMenu).toBeVisible({
      timeout: 20000
    });

    await this.audiencesMenu.click();

    await expect(this.savedAudiencesHeading).toBeVisible({
      timeout: 30000
    });

    await expect(this.newAudienceButton).toBeVisible({
      timeout: 30000
    });

    await expect(this.targetingHeading).toBeVisible({
      timeout: 30000
    });

    console.log('Audience page opened successfully.');
    console.log(`Current URL: ${this.page.url()}`);
  }

  async verifyPageLoaded() {
    await expect(this.pageHeading).toBeVisible();
    await expect(this.pageDescription).toBeVisible();
    await expect(this.savedAudiencesHeading).toBeVisible();
    await expect(this.newAudienceButton).toBeVisible();
    await expect(this.targetingHeading).toBeVisible();

    console.log('Audience page loaded successfully.');
  }

  async verifyAudienceMenuSelected() {
    await expect(this.audiencesMenu).toBeVisible();

    const menuContainer = this.audiencesMenu.locator(
      'xpath=ancestor::*[self::a or self::button or @role="link" or @role="button"][1]'
    );

    if (
      await menuContainer.isVisible().catch(() => false)
    ) {
      const className =
        await menuContainer.getAttribute('class');

      const ariaCurrent =
        await menuContainer.getAttribute('aria-current');

      const backgroundColor =
        await menuContainer.evaluate(element => {
          return getComputedStyle(element).backgroundColor;
        });

      const selected =
        ariaCurrent === 'page' ||
        /active|selected/i.test(className || '') ||
        (
          backgroundColor !== 'rgba(0, 0, 0, 0)' &&
          backgroundColor !== 'transparent'
        );

      expect(selected).toBeTruthy();
    }

    console.log('Audiences navigation item is selected.');
  }

  async verifySavedAudiencesSection() {
    await expect(this.savedAudiencesHeading).toBeVisible();
    await expect(this.savedAudiencesDescription).toBeVisible();
    await expect(this.savedAudienceSearch).toBeVisible();
    await expect(this.newAudienceButton).toBeVisible();
    await expect(this.allBrandFilter).toBeVisible();

    console.log('Saved Audiences section verified.');
  }

  async selectBrandFilter(brandName) {
    const brandFilter = this.page
      .getByText(brandName, {
        exact: true
      })
      .first();

    await expect(brandFilter).toBeVisible();

    await brandFilter.click();
    await this.page.waitForTimeout(600);

    console.log(`Brand filter selected: ${brandName}`);
  }

  async selectFirstAvailableBrandFilter() {
    const knownBrand = this.page
      .getByText('Dell Enterprise Solutions 2026', {
        exact: true
      })
      .first();

    if (await knownBrand.isVisible().catch(() => false)) {
      await knownBrand.click();
      await this.page.waitForTimeout(700);

      console.log(
        'Brand filter selected: Dell Enterprise Solutions 2026'
      );

      return 'Dell Enterprise Solutions 2026';
    }

    console.log('No known brand filter was available.');
    return null;
  }

  async getFirstSavedAudienceName() {
  const addPeopleButton =
    this.addPeopleButtons.first();

  await expect(
    addPeopleButton,
    'No saved audience card is visible for the selected brand.'
  ).toBeVisible({
    timeout: 15000
  });

  /*
   * Start from the Add people button and move upward until
   * the complete saved-audience card is found.
   */
  let currentContainer = addPeopleButton;

  let cardText = '';

  for (
    let level = 0;
    level < 8;
    level += 1
  ) {
    currentContainer = currentContainer.locator('..');

    const containerText = await currentContainer
      .innerText()
      .catch(() => '');

    const containsCreatedDate =
      /Created\s+\d+/i.test(containerText);

    const containsCardAction =
      /Add people/i.test(containerText);

    if (
      containsCreatedDate &&
      containsCardAction
    ) {
      cardText = containerText;

      break;
    }
  }

  expect(
    cardText,
    'The complete saved audience card could not be resolved.'
  ).not.toBe('');

  console.log(
    `Saved audience card text:\n${cardText}`
  );

  const lines = cardText
    .split('\n')
    .map(value => value.trim())
    .filter(Boolean);

  const ignoredExactValues = [
    'add people',
    'edit',
    'duplicate',
    'contact',
    'contacts',
    'person',
    'people'
  ];

  const candidateNames = lines.filter(value => {
  const normalizedValue =
    value.toLowerCase();

  if (
    ignoredExactValues.includes(
      normalizedValue
    )
  ) {
    return false;
  }

  /*
   * Ignore one-character avatar initials such as "D".
   */
  if (value.length <= 1) {
    return false;
  }

  if (/^Created\s/i.test(value)) {
    return false;
  }

  if (
    /^\d+\s*(people|person|contacts?)?$/i.test(
      value
    )
  ) {
    return false;
  }

  if (
    /Dell Enterprise Solutions 2026/i.test(
      value
    )
  ) {
    return false;
  }

  return true;
});

/*
 * Prefer a value containing "Audience" because the card can
 * contain unrelated labels before the actual saved-list name.
 */
const audienceName =
  candidateNames.find(value =>
    /audience/i.test(value)
  ) ||
  candidateNames[0];

expect(
  audienceName,
  `Unable to extract the saved audience name from: ${cardText}`
).toBeTruthy();

expect(
  audienceName.length,
  `Extracted audience name is too short: ${audienceName}`
).toBeGreaterThan(1);

console.log(
  `Dynamic saved audience: ${audienceName}`
);

return audienceName;
}


  async searchSavedAudience(searchText) {
    await this.savedAudienceSearch.fill(searchText);

    await expect(this.savedAudienceSearch).toHaveValue(
      searchText
    );

    await this.page.waitForTimeout(700);

    console.log(`Saved audience search entered: ${searchText}`);
  }

  async verifySavedAudienceSearchResult(
  searchText
) {
  const addPeopleButton =
    this.addPeopleButtons.first();

  await expect(
    addPeopleButton,
    `No saved audience card was returned for: ${searchText}`
  ).toBeVisible({
    timeout: 15000
  });

  let cardContainer = addPeopleButton;
  let cardText = '';

  for (
    let level = 0;
    level < 8;
    level += 1
  ) {
    cardContainer = cardContainer.locator('..');

    const containerText = await cardContainer
      .innerText()
      .catch(() => '');

    if (
      /Created\s+\d+/i.test(containerText) &&
      /Add people/i.test(containerText)
    ) {
      cardText = containerText;
      break;
    }
  }

  expect(
    cardText.toLowerCase(),
    `The returned saved-audience card does not contain: ${searchText}`
  ).toContain(
    searchText.toLowerCase()
  );

  console.log(
    `Saved audience verified: ${searchText}`
  );
}

  async clearSavedAudienceSearch() {
    await this.savedAudienceSearch.fill('');
    await expect(this.savedAudienceSearch).toHaveValue('');

    console.log('Saved audience search cleared.');
  }

  async verifyNonExistingAudienceSearch(searchText) {
    await this.searchSavedAudience(searchText);

    const exactMatch = this.page.getByText(searchText, {
      exact: true
    });

    await expect(exactMatch).toHaveCount(0);

    const emptyState = this.page
      .getByText(/No.*audience|No.*list|No results/i)
      .first();

    if (await emptyState.isVisible().catch(() => false)) {
      console.log('Saved-audience empty state is visible.');
    }

    console.log('Non-existing saved-audience search verified.');
  }

  async verifySavedAudienceCard() {
    const addPeople = this.addPeopleButtons.first();

    if (!(await addPeople.isVisible().catch(() => false))) {
      await this.selectFirstAvailableBrandFilter();
    }

    await expect(this.addPeopleButtons.first()).toBeVisible({
      timeout: 10000
    });

    await expect(this.editButtons.first()).toBeVisible();
    await expect(this.duplicateButtons.first()).toBeVisible();

    console.log('Saved audience card actions verified.');
  }

  async clickNewAudienceAndVerifyScroll() {
    const previousPath = new URL(this.page.url()).pathname;

    await this.newAudienceButton.click();

    await expect(this.targetingHeading).toBeVisible({
      timeout: 10000
    });

    await expect
      .poll(
        () => {
          return this.targetingHeading.evaluate(element => {
            const rectangle = element.getBoundingClientRect();

            return (
              rectangle.top >= 0 &&
              rectangle.top < window.innerHeight
            );
          });
        },
        {
          message:
            'Who are you targeting was not scrolled into view.',
          timeout: 10000
        }
      )
      .toBe(true);

    expect(new URL(this.page.url()).pathname).toBe(previousPath);

    console.log(
      '+ New Audience scrolled to the targeting section on the same page.'
    );
  }

  async verifyTargetingInitialState() {
    await this.targetingHeading.scrollIntoViewIfNeeded();

    await expect(this.targetingHeading).toBeVisible();
    await expect(this.targetingDescription).toBeVisible();
    await expect(this.companiesTab).toBeVisible();
    await expect(this.peopleTab).toBeVisible();
    await expect(this.searchButton).toBeVisible();
    await expect(this.coreFiltersHeading).toBeVisible();

    const anyFilterVisible =
      await this.locationControl.isVisible().catch(() => false) ||
      await this.statesControl.isVisible().catch(() => false) ||
      await this.companySizeControl.isVisible().catch(() => false);

    expect(anyFilterVisible).toBeTruthy();

    console.log('Targeting initial state verified.');
  }

  async selectTargetMode(mode) {
    const control =
      mode.toLowerCase() === 'people'
        ? this.peopleTab
        : this.companiesTab;

    await expect(control).toBeVisible();
    await control.click();
    await this.page.waitForTimeout(500);

    console.log(`Audience targeting mode selected: ${mode}`);
  }

  async verifyCompaniesModeSelected() {
    await expect(this.companiesTab).toBeVisible();

    const ariaPressed =
      await this.companiesTab.getAttribute('aria-pressed');

    const className =
      await this.companiesTab.getAttribute('class');

    const backgroundColor =
      await this.companiesTab.evaluate(element => {
        return getComputedStyle(element).backgroundColor;
      });

    const selected =
      ariaPressed === 'true' ||
      /active|selected|filled/i.test(className || '') ||
      (
        backgroundColor !== 'rgba(0, 0, 0, 0)' &&
        backgroundColor !== 'transparent'
      );

    expect(selected).toBeTruthy();

    console.log('Companies mode is selected.');
  }

  async toggleCoreFilters() {
    await expect(this.coreFiltersHeading).toBeVisible({
      timeout: 15000
    });

    await this.coreFiltersHeading.click();
    await this.page.waitForTimeout(400);

    console.log('Core filter section toggled.');
  }

  async verifyCompanyCoreFilters() {
    await this.targetingHeading.scrollIntoViewIfNeeded();

    await expect(this.coreFiltersHeading).toBeVisible({
      timeout: 15000
    });

    let locationVisible =
      await this.locationControl.isVisible().catch(() => false);

    if (!locationVisible) {
      await this.coreFiltersHeading.click();
      await this.page.waitForTimeout(500);

      locationVisible =
        await this.locationControl.isVisible().catch(() => false);
    }

    expect(locationVisible).toBeTruthy();

    await expect(this.statesControl).toBeVisible({
      timeout: 15000
    });

    await expect(this.citiesControl).toBeVisible({
      timeout: 15000
    });

    await expect(this.companySizeControl).toBeVisible({
      timeout: 15000
    });

    await expect(this.revenueHeading).toBeVisible({
      timeout: 15000
    });

    console.log(
      'Current searchable Company dropdowns verified: Location, State, Cities and Company size.'
    );
  }

  async findVisibleOption(optionText) {
  const normalizeOption = value => {
    return String(value)
      .toLowerCase()
      .replace(/employees?/gi, '')
      .replace(/[^a-z0-9]/g, '')
      .trim();
  };

  const expectedValue = normalizeOption(optionText);
  const escapedText = this.escapeRegExp(optionText);

  /*
   * First attempt: find an exact accessible option.
   */
  const exactPattern = new RegExp(
    `^${escapedText}$`,
    'i'
  );

  const exactRoleOptions = this.page.getByRole(
    'option',
    {
      name: exactPattern
    }
  );

  const exactRoleOptionCount =
    await exactRoleOptions.count();

  for (
    let index = exactRoleOptionCount - 1;
    index >= 0;
    index -= 1
  ) {
    const option = exactRoleOptions.nth(index);

    if (
      await option
        .isVisible()
        .catch(() => false)
    ) {
      return option;
    }
  }

  /*
   * Second attempt: inspect every visible dropdown option.
   * This handles formatting differences such as:
   *
   * 51-200
   * 51 - 200
   * 51 – 200
   * 51-200 employees
   */
  const dropdownOptions = this.page.locator(
    [
      '[role="option"]',
      '[data-combobox-option]',
      '.mantine-Select-option',
      '.mantine-Combobox-option'
    ].join(', ')
  );

  const dropdownOptionCount =
    await dropdownOptions.count();

  for (
    let index = 0;
    index < dropdownOptionCount;
    index += 1
  ) {
    const option = dropdownOptions.nth(index);

    const visible = await option
      .isVisible()
      .catch(() => false);

    if (!visible) {
      continue;
    }

    const optionTextValue = await option
      .innerText()
      .catch(() => '');

    const normalizedActual =
      normalizeOption(optionTextValue);

    if (
      normalizedActual === expectedValue ||
      normalizedActual.includes(expectedValue) ||
      expectedValue.includes(normalizedActual)
    ) {
      return option;
    }
  }

  /*
   * Third attempt: inspect visible text elements.
   */
  const matchingTexts = this.page.getByText(
    new RegExp(escapedText, 'i')
  );

  const matchingTextCount =
    await matchingTexts.count();

  for (
    let index = matchingTextCount - 1;
    index >= 0;
    index -= 1
  ) {
    const option = matchingTexts.nth(index);

    if (
      await option
        .isVisible()
        .catch(() => false)
    ) {
      return option;
    }
  }

  return null;
}

  async selectSearchableDropdown(control, optionText) {
  await expect(
    control,
    `Dropdown is not visible for option: ${optionText}`
  ).toBeVisible({
    timeout: 15000
  });

  await expect(
    control,
    `Dropdown is disabled for option: ${optionText}`
  ).toBeEnabled({
    timeout: 15000
  });

  await control.scrollIntoViewIfNeeded();
  await control.click();

  /*
   * All current Audience dropdowns are searchable.
   * Enter the required option in the dropdown search input.
   */
  const editable = await control
    .evaluate(element => {
      return (
        element instanceof HTMLInputElement &&
        !element.readOnly &&
        !element.disabled
      );
    })
    .catch(() => false);

  if (editable) {
    await control.fill(optionText);
  } else {
    await this.page.keyboard.type(optionText, {
      delay: 50
    });
  }

  /*
   * Resolve the visible option through the existing common
   * option-finding method.
   */
  const option = await this.findVisibleOption(optionText);

  expect(
    option,
    `Searchable dropdown option was not found: ${optionText}`
  ).not.toBeNull();

  await option.click();

  /*
   * Location, State, City and Company Size dropdowns remain
   * open after an option is selected. Escape closes the
   * dropdown without accidentally clicking another control.
   */
  await this.page.keyboard.press('Escape');

  const normalizedOption = optionText
    .trim()
    .toLowerCase();

  /*
   * A normal single-select may retain the selected value
   * inside the input.
   *
   * A searchable multi-select clears its search input and
   * displays the selection as a visible chip.
   *
   * Accept either valid UI behaviour.
   */
  await expect
    .poll(
      async () => {
        const inputValue = await control
          .inputValue()
          .catch(() => '');

        if (
          inputValue.trim().toLowerCase() ===
          normalizedOption
        ) {
          return true;
        }

        const selectedTexts = this.page.getByText(
          optionText,
          {
            exact: true
          }
        );

        const selectedTextCount =
          await selectedTexts.count();

        for (
          let index = 0;
          index < selectedTextCount;
          index += 1
        ) {
          const selectedValueVisible =
            await selectedTexts
              .nth(index)
              .isVisible()
              .catch(() => false);

          if (selectedValueVisible) {
            return true;
          }
        }

        return false;
      },
      {
        message:
          `Dropdown did not retain selected value: ${optionText}`,
        timeout: 10000
      }
    )
    .toBe(true);

  console.log(
    `Searchable dropdown value selected: ${optionText}`
  );
}


async selectLocation(locationName) {
  await this.selectSearchableDropdown(
    this.locationControl,
    locationName
  );

  console.log(
    `Location filter applied: ${locationName}`
  );
}

async applyStateFilter(stateName) {
  await this.selectSearchableDropdown(
    this.statesControl,
    stateName
  );

  /*
   * The City control changes its placeholder after selecting
   * a State. The shared locator supports both the disabled
   * and enabled placeholder values.
   */
  await expect(
    this.citiesControl,
    `Cities dropdown was not displayed after selecting ${stateName}`
  ).toBeVisible({
    timeout: 15000
  });

  await expect(
    this.citiesControl,
    `Cities dropdown did not become enabled after selecting ${stateName}`
  ).toBeEnabled({
    timeout: 15000
  });

  console.log(
    `State filter applied: ${stateName}`
  );
}

async applyCityFilter(cityName) {
  await expect(
    this.citiesControl,
    'Cities dropdown is not visible.'
  ).toBeVisible({
    timeout: 15000
  });

  await expect(
    this.citiesControl,
    'Cities dropdown is disabled.'
  ).toBeEnabled({
    timeout: 15000
  });

  await this.selectSearchableDropdown(
    this.citiesControl,
    cityName
  );

  console.log(
    `City filter applied: ${cityName}`
  );
}
async selectCompanySize(companySize) {
  await expect(
    this.companySizeControl,
    'Company Size dropdown is not visible.'
  ).toBeVisible({
    timeout: 15000
  });

  await expect(
    this.companySizeControl,
    'Company Size dropdown is disabled.'
  ).toBeEnabled({
    timeout: 15000
  });

  await this.companySizeControl
    .scrollIntoViewIfNeeded();

  await this.companySizeControl.click();
  await this.companySizeControl.fill(companySize);

  let option = await this.findVisibleOption(
    companySize
  );

  /*
   * If filtering with the configured format returns nothing,
   * clear the search and inspect all dropdown options.
   */
  if (!option) {
    await this.companySizeControl.fill('');

    option = await this.findVisibleOption(
      companySize
    );
  }

  expect(
    option,
    `Company Size option was not found: ${companySize}`
  ).not.toBeNull();

  const actualOptionText = (
    await option.innerText()
  ).trim();

  await option.click();
  await this.page.keyboard.press('Escape');

  await expect
    .poll(
      async () => {
        const selectedValues = this.page.getByText(
          actualOptionText,
          {
            exact: true
          }
        );

        const count = await selectedValues.count();

        for (
          let index = 0;
          index < count;
          index += 1
        ) {
          if (
            await selectedValues
              .nth(index)
              .isVisible()
              .catch(() => false)
          ) {
            return true;
          }
        }

        return false;
      },
      {
        message:
          `Company Size was not retained: ${actualOptionText}`,
        timeout: 10000
      }
    )
    .toBe(true);

  console.log(
    `Company size filter applied: ${actualOptionText}`
  );
}

  async clearAllCompanyFilters() {
    const clearVisible =
      await this.clearFiltersButton.isVisible().catch(() => false);

    if (!clearVisible) {
      console.log('No Company filters need to be cleared.');
      return;
    }

    await this.clearFiltersButton.click();
    await this.page.waitForTimeout(500);

    await expect(this.statesControl).toHaveValue('');

    await expect(this.citiesControl).toBeDisabled();

    console.log('Company filters cleared successfully.');
  }

  async startSearch() {
    await expect(this.searchButton).toBeEnabled();

    await this.searchButton.click();

    console.log('Audience search started.');
  }

  async verifyLoadingState() {
    await expect(this.loadingAudienceData).toBeVisible({
      timeout: 15000
    });

    await expect(this.pendingStatus).toBeVisible();
    await expect(this.cancelLoadingButton).toBeVisible();

    console.log('Audience loading state verified.');
  }

  async cancelLoadingIfAvailable() {
    const cancelVisible =
      await this.cancelLoadingButton
        .isVisible()
        .catch(() => false);

    if (!cancelVisible) {
      console.log(
        'Audience loading completed before cancellation.'
      );

      return false;
    }

    await this.cancelLoadingButton.click();

    await expect(this.searchButton).toBeVisible({
      timeout: 15000
    });

    console.log('Audience loading cancelled safely.');

    return true;
  }

  async waitForAudienceReady() {
    await expect
      .poll(
        async () => {
          const resultVisible =
            await this.companyMatchHeading
              .isVisible()
              .catch(() => false);

          const readyVisible =
            await this.audienceReadyMessage
              .isVisible()
              .catch(() => false);

          return resultVisible || readyVisible;
        },
        {
          message: 'Audience search did not complete.',
          timeout: 120000,
          intervals: [1000, 2000, 3000]
        }
      )
      .toBe(true);

    console.log('Audience search completed.');
  }

  async verifyCompanyResults() {
  await expect(
    this.companyMatchHeading,
    'Company match count was not displayed.'
  ).toBeVisible({
    timeout: 30000
  });

  const matchHeadingText = await this.companyMatchHeading
    .innerText();

  const countMatch = matchHeadingText.match(
    /([\d,]+)\s+companies?\s+match/i
  );

  expect(
    countMatch,
    `Unable to read company count from: ${matchHeadingText}`
  ).not.toBeNull();

  const companyCount = Number(
    countMatch[1].replace(/,/g, '')
  );

  expect(
    companyCount,
    [
      'No companies were returned for the selected filters.',
      'Tamil Nadu returns companies during manual inspection,',
      'but the searchable-dropdown UI returned zero results.',
      `Displayed heading: ${matchHeadingText}`
    ].join(' ')
  ).toBeGreaterThan(0);

  await expect(this.companyColumn).toBeVisible();
  await expect(this.industryColumn).toBeVisible();
  await expect(this.sizeColumn).toBeVisible();
  await expect(this.locationColumn).toBeVisible();
  await expect(this.peopleColumn).toBeVisible();

  console.log(
    `Company results verified. Matching companies: ${companyCount}`
  );
}

  async verifyPagination() {
    await expect(this.pageIndicator.last()).toBeVisible();
    await expect(this.previousButton).toBeVisible();
    await expect(this.nextButton).toBeVisible();

    console.log('Audience pagination verified.');
  }

  async getCurrentPageNumber() {
    const text = await this.pageIndicator.last().innerText();
    const match = text.match(/Page\s+(\d+)\s+of/i);

    return match ? Number(match[1]) : null;
  }

async goToNextPage() {
  const currentPage = await this.getCurrentPageNumber();
  expect(currentPage, 'Current audience results page').toBeGreaterThan(0);

  const targetPage = currentPage + 1;

  await expect(this.nextButton).toBeEnabled();

  const [response] = await Promise.all([
    this.page.waitForResponse(response => {
      const request = response.request();

      if (
        request.method() !== 'POST' ||
        new URL(response.url()).pathname.replace(/\/$/, '') !==
          '/api/sprouts/contacts/search'
      ) {
        return false;
      }

      try {
        return Number(request.postDataJSON()?.page) === targetPage;
      } catch {
        return false;
      }
    }, { timeout: 30_000 }),
    this.nextButton.click()
  ]);

  expect(response.ok(), `Search for page ${targetPage} should succeed`).toBe(true);

  const downloadError = await response.finished();
  expect(downloadError, `Page ${targetPage} response should finish`).toBeNull();

  await expect.poll(
    () => this.getCurrentPageNumber(),
    {
      timeout: 20_000,
      message: `Next should move from page ${currentPage} to page ${targetPage}.`
    }
  ).toBe(targetPage);

  console.log(`Moved to result page ${targetPage}; search response finished.`);
}

  async goToPreviousPage() {
  // await expect(
  //   this.loadingAudienceData,
  //   'Audience loading must finish before clicking Previous.'
  // ).toBeHidden({ timeout: 20_000 });

  const currentPage = await this.getCurrentPageNumber();

  expect(
    currentPage,
    'Previous pagination must start on page 2 or later.'
  ).toBeGreaterThan(1);

  await expect(this.previousButton).toBeEnabled();
  await this.previousButton.click();

  await expect.poll(
    () => this.getCurrentPageNumber(),
    {
      timeout: 20_000,
      message: `Previous should move from page ${currentPage} to page ${currentPage - 1}.`
    }
  ).toBe(currentPage - 1);

  console.log(`Moved from page ${currentPage} to page ${currentPage - 1}.`);
}

  async verifyFirstPagePreviousBehavior() {
    expect(await this.getCurrentPageNumber()).toBe(1);

    if (
      await this.previousButton.isDisabled().catch(() => false)
    ) {
      console.log('Previous is disabled on page 1.');
      return;
    }

    await this.previousButton.click();

    expect(await this.getCurrentPageNumber()).toBe(1);
  }

  async verifyKeyboardAccessibility() {
    await this.newAudienceButton.focus();
    await expect(this.newAudienceButton).toBeFocused();

    await this.page.keyboard.press('Tab');

    const activeTag = await this.page.evaluate(() => {
      return document.activeElement?.tagName || null;
    });

    expect(activeTag).not.toBeNull();

    console.log('Audience keyboard focus verified.');
  }
}

module.exports = AudiencePage;