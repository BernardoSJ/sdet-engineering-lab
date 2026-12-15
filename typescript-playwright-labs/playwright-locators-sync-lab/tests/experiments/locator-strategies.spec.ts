import { test, expect } from '@playwright/test';

test('LOC-01 - Locator strategy', async ({page}) => {
    await page.setContent(`
        <h1>Booking Management</h1>
        
        <label for="customer">Customer Name</label>
        <input id="customer" placeholder="Enter customer name" />

        <button data-testid="create-booking">Create Booking</button>
        <p data-testid="booking-status">Pending</p>
        <script>
            document.querySelector('[data-testid="create-booking"]')
                .addEventListener('click', () => {
                    document.querySelector(
                        '[data-testid="booking-status"]'
                    ).textContent = 'Created';
                });
        </script>
    `);

    //getByRole()
    const heading = page.getByRole("heading", { name: "Booking Management" });
    const button = page.getByRole("button", { name: "Create Booking" });

    //getByLabel()
    const customerInput = page.getByLabel("Customer Name");

    //getByPlaceholder()
    const input = page.getByPlaceholder("Enter customer name");

    //getByText()
    const pendingText = page.getByText("Pending");

    // getByTestId()
    const statusByTestId = page.getByTestId('booking-status');

    // locator()
    const inputByCss = page.locator('#customer');

    await expect(heading).toBeVisible();
    await expect(customerInput).toBeVisible();
    await expect(input).toBeVisible();
    await expect(pendingText).toBeVisible();
    await expect(statusByTestId).toHaveText('Pending');
    await expect(inputByCss).toBeVisible();
});

test('LOC-02 - Ambiguous locator', async ({page}) => {
    await page.setContent(`
        <section aria-label="Booking list">

            <article>
                <h2>Booking A</h2>
                <p>Alex Smith</p>
                <button>Details</button>
                <button>Cancel</button>
            </article>

            <article>
                <h2>Booking B</h2>
                <p>Mary Johnson</p>
                <button>Details</button>
                <button>Cancel</button>
            </article>

            <article>
                <h2>Booking C</h2>
                <p>John Williams</p>
                <button>Details</button>
                <button>Cancel</button>
            </article>

        </section>
    `);

    await page.getByRole('button', { name: 'Details' }).click();

});

test('LOC-03 - Multiple elements', async ({page}) => {
    await page.setContent(`
        <section aria-label="Booking list">

            <article>
                <h2>Booking A</h2>
                <p>Alex Smith</p>
                <button>Details</button>
                <button>Cancel</button>
            </article>

            <article>
                <h2>Booking B</h2>
                <p>Mary Johnson</p>
                <button>Details</button>
                <button>Cancel</button>
            </article>

            <article>
                <h2>Booking C</h2>
                <p>John Williams</p>
                <button>Details</button>
                <button>Cancel</button>
            </article>

        </section>
    `);

    const detailsButtons = page.getByRole('button', { name: 'Details' });
    expect(detailsButtons).toHaveCount(3);
});

test('LOC-04 - Filter using text', async ({page}) => {
    await page.setContent(`
        <section aria-label="Booking list">

            <article>
                <h2>Booking A</h2>
                <p>Alex Smith</p>
                <button>Details</button>
                <button>Cancel</button>
            </article>

            <article>
                <h2>Booking B</h2>
                <p>Mary Johnson</p>
                <button>Details</button>
                <button>Cancel</button>
            </article>

            <article>
                <h2>Booking C</h2>
                <p>John Williams</p>
                <button>Details</button>
                <button>Cancel</button>
            </article>

        </section>
    `);

    const articleBookingB = page.locator('article').filter({ hasText: 'Booking B' });
    const name = articleBookingB.locator("p");
    await expect(name).toHaveText("Mary Johnson");
    const cancelButtonBookingB = articleBookingB.getByRole('button', { name: 'Cancel' })
    await cancelButtonBookingB.click();
});

test('LOC-05 - Filter using another locator', async ({page}) => {
    await page.setContent(`
        <section aria-label="Booking list">

            <article>
                <h2>Booking A</h2>
                <p>Alex Smith</p>
                <button>Details</button>
                <button>Cancel</button>
            </article>

            <article>
                <h2>Booking B</h2>
                <p>Mary Johnson</p>
                <button>Details</button>
                <button>Cancel</button>
            </article>

            <article>
                <h2>Booking C</h2>
                <p>John Williams</p>
                <button>Details</button>
                <button>Cancel</button>
            </article>

        </section>
    `);

    const articleBookingB = page.locator('article').filter({ has: page.getByRole('heading', {name: 'Booking B', exact: true}) });
    const name = articleBookingB.locator("p");
    await expect(name).toHaveText("Mary Johnson");
    const cancelButtonBookingB = articleBookingB.getByRole('button', { name: 'Cancel' })
    await cancelButtonBookingB.click();
});

test('LOC-06 - Positional locator', async ({page}) => {
    await page.setContent(`
        <section aria-label="Booking list">

            <article>
                <h2>Booking A</h2>
                <p>Alex Smith</p>
                <button>Details</button>
                <button>Cancel</button>
            </article>

            <article>
                <h2>Booking B</h2>
                <p>Mary Johnson</p>
                <button>Details</button>
                <button>Cancel</button>
            </article>

            <article>
                <h2>Booking C</h2>
                <p>John Williams</p>
                <button>Details</button>
                <button>Cancel</button>
            </article>

        </section>
    `);

    const articleBookingB = page.locator('article').nth(1);
    const name = articleBookingB.locator("p");
    await expect(name).toHaveText("Mary Johnson");
    const cancelButtonBookingB = articleBookingB.getByRole('button', { name: 'Cancel' })
    await cancelButtonBookingB.click();
});

test('LOC-07 - Exact matching', async ({page}) => {
    await page.setContent(`
        <button>Save</button>
        <button>Save Draft</button>
        <button>Save and Close</button>
    `);

    const partialMatchButtons = page.getByRole('button', { name: 'Save' });
    const exactOptionButton = page.getByRole('button', { name: 'Save', exact: true});
    const regexExactButton = page.getByRole('button', { name: /^Save$/ });

    await expect(partialMatchButtons).toHaveCount(3);
    await expect(partialMatchButtons).toHaveText(['Save', 'Save Draft', 'Save and Close']);

    await expect(exactOptionButton).toHaveCount(1);
    await expect(exactOptionButton).toHaveText('Save');

    await expect(regexExactButton).toHaveCount(1);
    await expect(regexExactButton).toHaveText('Save');
});