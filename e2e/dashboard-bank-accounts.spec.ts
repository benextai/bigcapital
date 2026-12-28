import { expect, test } from "@playwright/test";
import { fetchAccounts, readApiAuth } from "./_api";

const apiBase = process.env.PLAYWRIGHT_TEST_API_URL || "http://localhost:3000";

test("loads the details of the bank accounts selected in the organization settings", async ({
  page,
  request,
}) => {
  const auth = readApiAuth();
  const headers = {
    authorization: `Bearer ${auth.accessToken}`,
    "organization-id": auth.organizationId,
  };
  const accounts = await fetchAccounts(apiBase, auth);
  const primary = accounts.find(({ name }) => name === "Bank Account");
  const secondary = accounts.find(({ name }) => name === "Saving Bank Account");
  if (!primary || !secondary)
    throw new Error("Seeded bank accounts are missing");

  const primarySetting = {
    group: "homepage",
    key: "primary_bank_account_id",
    value: primary.id,
  };
  const secondarySetting = {
    group: "homepage",
    key: "secondary_bank_account_id",
    value: secondary.id,
  };
  const readSettings = async () => {
    const response = await request.get(`${apiBase}/api/settings`, { headers });
    await expect(response).toBeOK();
    return response.json();
  };
  expect(await readSettings()).toEqual(
    expect.arrayContaining([primarySetting, secondarySetting]),
  );

  const bankBalances = new Map([
    [primary.id, 125.5],
    [secondary.id, 250.75],
  ]);
  const requestedAccountIds = new Set<number>();

  await page.route(/\/api\/banking\/accounts\/\d+$/, async (route) => {
    const request = route.request();
    expect(request.method()).toBe("GET");
    const accountId = Number(new URL(request.url()).pathname.split("/").pop());
    requestedAccountIds.add(accountId);

    const bankBalance = bankBalances.get(accountId);
    if (bankBalance === undefined) {
      await route.fallback();
      return;
    }

    const response = await route.fetch();
    await expect(response).toBeOK();
    await route.fulfill({
      response,
      json: {
        ...(await response.json()),
        bank_balance: bankBalance,
        amount: 100,
        currency_code: "USD",
      },
    });
  });

  await page.route("**/api/banking/accounts", async (route) => {
    const response = await route.fetch();
    const bankAccounts: Array<Record<string, unknown>> = await response.json();
    await route.fulfill({
      response,
      json: [
        ...bankAccounts.map((account) => ({
          ...account,
          bank_balance: 0,
          amount: 0,
        })),
        ...Array.from({ length: 75 }, (_, index) => ({
          id: 10_000 + index,
          name: `Operating account ${index + 1}`,
          account_type: "bank",
          active: true,
        })),
      ],
    });
  });

  await page.goto("/");
  const dashboard = page.getByRole("main", { name: "Accounting dashboard" });
  const primaryCard = dashboard.getByRole("region", {
    name: primary.name,
    exact: true,
  });
  const secondaryCard = dashboard.getByRole("region", {
    name: secondary.name,
    exact: true,
  });
  // The bank accounts lead the widgets listed under "Trends".
  const firstWidgetHeading = dashboard
    .getByRole("heading", { name: "Trends", level: 2 })
    .locator("xpath=following::h2[1]");
  await expect(firstWidgetHeading).toHaveText(primary.name);
  await expect(primaryCard.getByText("$125.50", { exact: true })).toBeVisible();
  await expect(primaryCard.getByText("$100.00", { exact: true })).toBeVisible();
  await expect(primaryCard.getByText("$25.50", { exact: true })).toBeVisible();
  await expect(
    secondaryCard.getByText("$250.75", { exact: true }),
  ).toBeVisible();
  expect(requestedAccountIds).toEqual(new Set([primary.id, secondary.id]));

  await primaryCard
    .getByRole("button", { name: `${primary.name} actions` })
    .click();
  await page
    .getByRole("menuitem", { name: "View account transactions" })
    .click();
  await expect(page).toHaveURL(
    new RegExp(`/bank-accounts/${primary.id}/transactions$`),
  );
});
