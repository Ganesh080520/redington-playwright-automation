const path = require('path');

const {
  test,
  expect
} = require(
  '../fixtures/auth.fixture'
);

const {
  CampaignsPage
} = require(
  '../pages/CampaignsPage'
);

function requiredEnv(name) {
  const value = process.env[name];

  if (!value?.trim()) {
    throw new Error(
      `Missing required environment variable: ${name}`
    );
  }

  return value.trim();
}

test.describe(
  'Redington Campaigns — Positive Cases',
  () => {
    test(
      'CMP-P-001: Campaigns dashboard loads',
      async ({
        authenticatedPage
      }) => {
        const campaignsPage =
          new CampaignsPage(
            authenticatedPage
          );

        await campaignsPage
          .openCampaigns();

        await expect(
          campaignsPage
            .createCampaignButton
        ).toBeVisible();
      }
    );

    test(
      'CMP-P-005 to CMP-P-040: configure campaign and verify channels without launching',
      async ({
        authenticatedPage
      }) => {
        test.setTimeout(300000);

        const campaignsPage =
          new CampaignsPage(
            authenticatedPage
          );

        const campaignData = {
          name:
            requiredEnv(
              'CAMPAIGN_NAME'
            ),

          brand:
            requiredEnv(
              'CAMPAIGN_BRAND'
            ),

          product:
            requiredEnv(
              'CAMPAIGN_PRODUCT'
            ),

          objective:
            requiredEnv(
              'CAMPAIGN_OBJECTIVE'
            ),

          persona:
            requiredEnv(
              'CAMPAIGN_PERSONA'
            )
        };

        // ======================================
        // OPEN CAMPAIGN SETUP
        // ======================================

        await campaignsPage
          .openCampaigns();

        await campaignsPage
          .startCampaign();

        // ======================================
        // CAMPAIGN DETAILS
        // ======================================

        await campaignsPage
          .fillCampaignDetails(
            campaignData
          );

        await campaignsPage
          .verifySelectedCampaignDetails(
            campaignData
          );

        // ======================================
        // GEOGRAPHY
        // ======================================

      await campaignsPage.selectTargetState('Tamil Nadu');

        // ======================================
        // CAMPAIGN DURATION
        // ======================================

        await campaignsPage
          .selectCampaignDuration(
            requiredEnv(
              'CAMPAIGN_START_DATE'
            ),
            requiredEnv(
              'CAMPAIGN_END_DATE'
            )
          );

        await campaignsPage
          .verifyCampaignDuration();

        // ======================================
        // MDF BUDGET
        // ======================================

        const initialBudget =
          process.env
            .CAMPAIGN_MDF_BUDGET ||
          '12.5';

        await campaignsPage
          .verifyMdfBudget(
            initialBudget
          );

        const targetBudget =
          process.env
            .CAMPAIGN_TARGET_MDF_BUDGET;

        if (
          targetBudget &&
          targetBudget !==
            initialBudget
        ) {
          await campaignsPage
            .setMdfBudgetUsingMouse(
              targetBudget
            );

          await campaignsPage
            .verifyMdfBudget(
              targetBudget
            );
        }

        // ======================================
        // CAMPAIGN ASSETS
        // ======================================

        /*
         * Use CAMPAIGN_ASSET_FILE when supplied.
         * Otherwise use the configured brand
         * guideline filename.
         */
        // Attach the required brand file.
const assetFileName =
  process.env.CAMPAIGN_ASSET_FILE ||
 -  'dell-brand-guidelines.pdf';
 +  'novagrid-brand-guidelines.pdf';

const assetCategory =
  process.env.CAMPAIGN_ASSET_CATEGORY ||
  'guidelines';

await campaignsPage.attachBrandFile(
  'novagrid-brand-guidelines.pdf',
  'guidelines'
);

// Verify that the brand file was attached.
const assetState =
  await campaignsPage.verifyCampaignAssetsState();

console.log(
  `Campaign assets selected: ` +
  `${assetState.selectedAssetCount}`
);

expect(
  assetState.selectedAssetCount
).toBeGreaterThan(0);

/*
 * The updated Campaign Setup UI does not expose
 * the Choose the audience section in this flow.
 * Continue after attaching the campaign asset.
 */
console.log(
  'Audience selection is not available in the ' +
  'updated Campaign Setup UI. Continuing to channels.'
);

const canContinue =
  await campaignsPage.canContinueToChannels();

expect(
  canContinue,
  'Continue to channels should be enabled after ' +
  'completing campaign details and attaching an asset.'
).toBeTruthy();

await campaignsPage.continueToChannels();

await campaignsPage.verifyChannelsAndBudgetPage();

// Safety boundary: do not launch the campaign.
await expect(
  campaignsPage.saveAndContinueButton
).toBeVisible();

await expect(
  campaignsPage.saveAndContinueButton
).toBeEnabled();

// Safety boundary:
// Do not click Save & continue because the next
// step is Outreach & launch.
console.log(
  'Channel mix verified. ' +
  'Save & continue was intentionally not clicked.'
);

// console.log(
//   'Campaign configuration and channel validation completed. ' +
//   'Launch Campaign was not clicked.'
// );
    }
    );
  }
);

test('Outreach: select a saved audience without launching', async ({
  authenticatedPage
}) => {
  const campaignId = process.env.CAMPAIGN_OUTREACH_QA_ID?.trim();

  test.skip(!campaignId, 'Requires a dedicated QA campaign with saved channel mix.');

  const campaignsPage = new CampaignsPage(authenticatedPage);
  const audienceName = process.env.AUDIENCE_SAVED_NAME?.trim() || 'Test-IT';

  await campaignsPage.openOutreachForQaCampaign(campaignId);
  await campaignsPage.selectOutreachSavedAudience(audienceName);
});

test('Outreach: verify channel integration options without changing channel', async ({
  authenticatedPage
}) => {
  const campaignId = process.env.CAMPAIGN_OUTREACH_QA_ID?.trim();

  test.skip(!campaignId, 'Set CAMPAIGN_OUTREACH_QA_ID to a dedicated QA campaign.');

  const campaignsPage = new CampaignsPage(authenticatedPage);

  await campaignsPage.openOutreachForQaCampaign(campaignId);
  await campaignsPage.verifyOutreachIntegrationOptions();
});

test('Outreach: switch integration to LinkedIn and restore Email', async ({
  authenticatedPage
}) => {
  const campaignId = process.env.CAMPAIGN_OUTREACH_QA_ID?.trim();

  test.skip(!campaignId, 'Set CAMPAIGN_OUTREACH_QA_ID to a dedicated QA campaign.');

  const campaignsPage = new CampaignsPage(authenticatedPage);
  await campaignsPage.openOutreachForQaCampaign(campaignId);
  await campaignsPage.verifyOutreachChannelSwitch();
});

test('Outreach: integration persists after reload', async ({
  authenticatedPage
}) => {
  const campaignId = process.env.CAMPAIGN_OUTREACH_QA_ID?.trim();

  test.skip(!campaignId, 'Set CAMPAIGN_OUTREACH_QA_ID to a dedicated QA campaign.');

  const campaignsPage = new CampaignsPage(authenticatedPage);
  await campaignsPage.openOutreachForQaCampaign(campaignId);
  await campaignsPage.verifyOutreachIntegrationPersists();
});

test('Outreach: verify brand guideline is available without selecting it', async ({
  authenticatedPage
}) => {
  const campaignId = process.env.CAMPAIGN_OUTREACH_QA_ID?.trim();

  test.skip(!campaignId, 'Set CAMPAIGN_OUTREACH_QA_ID to a dedicated QA campaign.');

  const campaignsPage = new CampaignsPage(authenticatedPage);
  await campaignsPage.openOutreachForQaCampaign(campaignId);
  await campaignsPage.verifyOutreachGuidelineAvailable('novagrid-brand-guidelines.pdf');
});

test('Outreach: select and prepare a brand guideline', async ({
  authenticatedPage
}) => {
  const campaignId = process.env.CAMPAIGN_OUTREACH_QA_ID?.trim();
  const successText = process.env.CAMPAIGN_GUIDELINE_PREPARED_TEXT?.trim();

  test.skip(!campaignId, 'Set CAMPAIGN_OUTREACH_QA_ID to a dedicated QA campaign.');
  test.skip(!successText, 'Set CAMPAIGN_GUIDELINE_PREPARED_TEXT to the exact success message.');
  test.setTimeout(90_000);

  const campaignsPage = new CampaignsPage(authenticatedPage);
  await campaignsPage.openOutreachForQaCampaign(campaignId);
  await campaignsPage.verifyOutreachGuidelinePreparation(
    'novagrid-brand-guidelines.pdf',
    successText
  );
});

test('Outreach: enter and clear a manual brief', async ({
  authenticatedPage
}) => {
  const campaignId = process.env.CAMPAIGN_OUTREACH_QA_ID?.trim();

  test.skip(!campaignId, 'Set CAMPAIGN_OUTREACH_QA_ID to a dedicated QA campaign.');

  const campaignsPage = new CampaignsPage(authenticatedPage);
  await campaignsPage.openOutreachForQaCampaign(campaignId);
  await campaignsPage.verifyOutreachManualBrief();
});

test('Outreach: upload and preview a TXT brief', async ({ authenticatedPage }) => {
  const campaignId = process.env.CAMPAIGN_OUTREACH_UPLOAD_QA_ID?.trim();
  test.skip(
    !campaignId,
    'Set CAMPAIGN_OUTREACH_UPLOAD_QA_ID to a clean, dedicated QA campaign.'
  );

  const filePath = require('node:path').resolve(
    __dirname,
    '../test-data/QA.txt'
  );

  const campaignsPage = new CampaignsPage(authenticatedPage);
  await campaignsPage.openOutreachForQaCampaign(campaignId);
  await campaignsPage.verifyOutreachTxtBriefPreview(filePath);
});

test('Outreach: TXT brief stays cleared after reload', async ({ authenticatedPage }) => {
  const campaignId = process.env.CAMPAIGN_OUTREACH_CLEAR_QA_ID?.trim();
  test.skip(
    !campaignId,
    'Set CAMPAIGN_OUTREACH_CLEAR_QA_ID to a dedicated QA campaign with the saved QA brief.'
  );

  const campaignsPage = new CampaignsPage(authenticatedPage);
  await campaignsPage.openOutreachForQaCampaign(campaignId);
  await campaignsPage.verifyOutreachTxtBriefClearPersists();
});

test('Outreach: Generate messages requires a ready guideline', async ({ authenticatedPage }) => {
  const campaignId = process.env.CAMPAIGN_OUTREACH_GENERATE_QA_ID?.trim();

  test.skip(
    !campaignId,
    'Set CAMPAIGN_OUTREACH_GENERATE_QA_ID to a fresh, dedicated QA campaign.'
  );

  test.setTimeout(90_000);

  const campaignsPage = new CampaignsPage(authenticatedPage);
  await campaignsPage.openOutreachForQaCampaign(campaignId);
  await campaignsPage.verifyOutreachGenerateMessagesButtonState();
});
//--------------------------------
// Separate test for Outreach:
test('Outreach: Generate messages is enabled with a ready guideline', async ({ authenticatedPage }) => {
  test.setTimeout(90_000);

  const campaignId = process.env.CAMPAIGN_OUTREACH_READY_QA_ID?.trim();
  test.skip(
    !campaignId,
    'Set CAMPAIGN_OUTREACH_READY_QA_ID to a dedicated QA draft with no guideline selected.'
  );

  const campaignsPage = new CampaignsPage(authenticatedPage);
  await campaignsPage.openOutreachForQaCampaign(campaignId);
  await campaignsPage.verifyOutreachGenerateMessagesEnabledWithReadyGuideline();
});
//--------------------------------

test('Outreach: review existing generated drafts without sending', async ({ authenticatedPage }) => {
  const campaignId = process.env.CAMPAIGN_OUTREACH_DRAFTS_QA_ID?.trim();

  test.skip(
    !campaignId,
    'Set CAMPAIGN_OUTREACH_DRAFTS_QA_ID to a QA campaign with existing generated drafts.'
  );

  const campaignsPage = new CampaignsPage(authenticatedPage);
  await campaignsPage.openOutreachForQaCampaign(campaignId);
  await campaignsPage.verifyOutreachExistingGeneratedDrafts();
});