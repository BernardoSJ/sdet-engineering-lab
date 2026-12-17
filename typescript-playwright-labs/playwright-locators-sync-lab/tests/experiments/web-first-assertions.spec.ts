import { test, expect } from '@playwright/test';

const bookingPage = `
    <button id="create">Create Booking</button>

    <p id="status">Pending</p>

    <p id="confirmation" hidden>
        Booking successfully created
    </p>

    <script>
        document.getElementById('create')
            .addEventListener('click', () => {

                document.getElementById('status')
                    .textContent = 'Processing';

                setTimeout(() => {

                    document.getElementById('status')
                        .textContent = 'Completed';

                    document.getElementById('confirmation')
                        .hidden = false;

                }, 1500);
            });
    </script>
`;

test('ASSERT-01 — Traditional text assertion', async ({ page }) => {
    await page.setContent(bookingPage);
    const startTime = Date.now();
    await page.getByRole('button', { name: 'Create Booking' }).click();
    const status = await page.locator('#status').textContent();
    try {
        expect(status).toBe('Completed');
        console.log('PASSED');
    } catch (error) {
        console.log('FAILED');
        throw error;
    }finally{
        const totalTime = Date.now() - startTime;
        console.log(`Total time ${totalTime} Ms `);
    }
});

test('ASSERT-02 — Web-first text assertion', async ({ page }) => {
    await page.setContent(bookingPage);
    const startTime = Date.now();
    await page.getByRole('button', { name: 'Create Booking' }).click();
    const status = page.locator('#status');
    try {
        await expect(status).toHaveText('Completed');
        console.log('PASSED');
    } catch (error) {
        console.log('FAILED');
        throw error;
    }finally{
        const totalTime = Date.now() - startTime;
        console.log(`Total time ${totalTime} Ms `);
    }
});

test('ASSERT-03 — Traditional visibility assertion', async ({ page }) => {
    await page.setContent(bookingPage);
    const startTime = Date.now();
    await page.getByRole('button', { name: 'Create Booking' }).click();
    const isVisible = await page.locator('#confirmation').isVisible();
    try {
        expect(isVisible).toBe(true);
        console.log('PASSED');
    } catch (error) {
        console.log('FAILED');
        throw error;
    }finally{
        const totalTime = Date.now() - startTime;
        console.log(`Total time ${totalTime} Ms `);
    }
});

test('ASSERT-04 — Web-first visibility assertion', async ({ page }) => {
    await page.setContent(bookingPage);
    const startTime = Date.now();
    await page.getByRole('button', { name: 'Create Booking' }).click();
    const confirmation = page.locator('#confirmation');

    try {
        await expect(confirmation).toBeVisible();
        console.log('PASSED');
    } catch (error) {
        console.log('FAILED');
        throw error;
    } finally{
        const totalTime = Date.now() - startTime;
        console.log(`Total time ${totalTime} Ms `);
    }
});

test('ASSERT-05 — Multiple state transitions', async ({ page }) => {
    await page.setContent(bookingPage);
    const status = page.locator('#status');
    const confirmation = page.locator('#confirmation');
    const startTime = Date.now();
    try {
        await expect(status).toHaveText('Pending');
        await expect(confirmation).toBeHidden();
        await page.getByRole('button', { name: 'Create Booking' }).click();

        await expect(status).toHaveText('Processing');
        await expect(confirmation).toBeHidden();

        await expect(confirmation).toBeVisible();
        await expect(status).toHaveText('Completed');

        await expect(confirmation).toHaveText('Booking successfully created');
        console.log('PASSED');
    } catch (error) {
        console.log('FAILED');
        throw error;
    }finally{
        const totalTime = Date.now() - startTime;
        console.log(`Total time ${totalTime} Ms `);
    }
});

test('ASSERT-06 — Insufficient assertion timeout', async ({ page }) => {
    await page.setContent(bookingPage);
    const status = page.locator('#status');
    const startTime = Date.now();
    try {
        await page.getByRole('button', { name: 'Create Booking' }).click();
        await expect(status).toHaveText('Completed', { timeout: 500 });
        console.log('PASSED');
    } catch (error) {
        console.log('FAILED');
        throw error;
    }finally{
        const totalTime = Date.now() - startTime;
        console.log(`Total time ${totalTime} Ms `);
    }
});

test('ASSERT-07 — Sufficient assertion timeout', async ({ page }) => {
    await page.setContent(bookingPage);
    const status = page.locator('#status');
    const startTime = Date.now();
    try {
        await page.getByRole('button', { name: 'Create Booking' }).click();
        await expect(status).toHaveText('Completed', { timeout: 10_000 });
        console.log('PASSED');
    } catch (error) {
        console.log('FAILED');
        throw error;
    }finally{
        const totalTime = Date.now() - startTime;
        console.log(`Total time ${totalTime} Ms `);
    }
});

test('ASSERT-08 — Action timeout', async ({ page }) => {
    await page.setContent(`
        <button id="create" disabled>Create Booking</button>

        <script>
            setTimeout(() => {
                document.getElementById('create')
                    .disabled = false;
            }, 1500);
        </script>
    `);
    const createBooking = page.getByRole('button', { name: 'Create Booking' });
    const startTime = Date.now();
    try {
        await createBooking.click({ timeout: 500 });
        console.log('PASSED');
    } catch (error) {
        console.log('FAILED');
        throw error;
    }finally{
        const totalTime = Date.now() - startTime;
        console.log(`Total time ${totalTime} Ms `);
    }
});

test('ASSERT-09 — Test timeout vs. Assertion timeout', async ({ page }) => {
    await page.setContent(bookingPage);
    const status = page.locator('#status');
    const startTime = Date.now();
    try {
        test.setTimeout(1000);
        await page.getByRole('button', { name: 'Create Booking' }).click();
        await expect(status).toHaveText('Completed', { timeout: 5000 });
        console.log('PASSED');
    } catch (error) {
        console.log('FAILED');
        throw error;
    }finally{
        const totalTime = Date.now() - startTime;
        console.log(`Total time ${totalTime} Ms `);
    }
});

test('ASSERT-10 — Custom polling', async ({ page }) => {
    await page.setContent(bookingPage);
    const startTime = Date.now();
    await page.getByRole('button', { name: 'Create Booking' }).click();
    const status = page.locator('#status');
    try {
        
        let attempts = 0;

        await expect.poll(async () => {
            attempts++;
            const currentStatus = await status.textContent();
            console.log(`Attempt ${attempts} - Status: ${currentStatus}`);

        return currentStatus;

        }, { timeout: 5000, intervals: [200]}).toBe('Completed');

        console.log('PASSED');
    } catch (error) {
        console.log('FAILED');
        throw error;
    }finally{
        const totalTime = Date.now() - startTime;
        console.log(`Total time ${totalTime} Ms `);
    }
});

test('ASSERT-11 — Custom polling intervals', async ({ page }) => {
    await page.setContent(bookingPage);
    const startTime = Date.now();
    await page.getByRole('button', { name: 'Create Booking' }).click();
    const status = page.locator('#status');
    try {
        
        let attempts = 0;

        await expect.poll(async () => {
            attempts++;
            const currentStatus = await status.textContent();
            console.log(`Attempt ${attempts} - Status: ${currentStatus}`);

        return currentStatus;

        }, { timeout: 5000, intervals: [100, 250, 500, 1000]}).toBe('Completed');

        console.log('PASSED');
    } catch (error) {
        console.log('FAILED');
        throw error;
    }finally{
        const totalTime = Date.now() - startTime;
        console.log(`Total time ${totalTime} Ms `);
    }
});

test('ASSERT-12 — Hard assertions', async ({ page }) => {
    await page.setContent(bookingPage);
    const startTime = Date.now();
    await page.getByRole('button', { name: 'Create Booking' }).click();
    const status = page.locator('#status');
    const confirmation = page.locator('#confirmation');
    try {
        
        await expect(status).toHaveText('Completed');
        await expect(status).toHaveText('Cancelled', {timeout: 500});

        console.log('First assertion completed');

        await expect(confirmation).toHaveText('Booking failed', { timeout: 500 });
        console.log('Second assertion completed');

        console.log('PASSED');
    } catch (error) {
        console.log('FAILED');
        throw error;
    }finally{
        const totalTime = Date.now() - startTime;
        console.log(`Total time ${totalTime} Ms `);
    }
});

test('ASSERT-13 — Soft assertions', async ({ page }) => {
    await page.setContent(bookingPage);
    const startTime = Date.now();
    await page.getByRole('button', { name: 'Create Booking' }).click();
    const status = page.locator('#status');
    const confirmation = page.locator('#confirmation');
    try {
        
        await expect(status).toHaveText('Completed');

        await expect.soft(status).toHaveText('Cancelled', { timeout: 500 });
        console.log('First assertion completed');

        await expect.soft(confirmation).toHaveText('Booking failed',{ timeout: 500 });
        console.log('Second assertion completed');

        console.log('Registered errors:',test.info().errors.length);

        console.log('PASSED');
    } catch (error) {
        console.log('FAILED');
        throw error;
    }finally{
        const totalTime = Date.now() - startTime;
        console.log(`Total time ${totalTime} Ms `);
    }
});