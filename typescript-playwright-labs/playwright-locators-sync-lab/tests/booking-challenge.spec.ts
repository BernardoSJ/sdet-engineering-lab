import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const bookingApp = readFileSync(
    'booking-challenge.html',
    'utf-8'
);

test.beforeEach(async ({ page }) => {
    await page.setContent(bookingApp);
});

test('Scenario 1 — Create a booking', async ({ page }) => {
    await page.locator('#customer').fill('Bernardo Salinas');
    await page.locator('#checkin').fill('2027-01-10');
    await page.locator('#checkout').fill('2027-01-15');

    const file = {
        name: 'booking.txt',
        mimeType: 'text/plain',
        buffer: Buffer.from('Booking information')
    };

    await page.getByLabel('Booking document').setInputFiles(file);

    await page.getByRole('button', { name: 'Create booking' }).click();

    await expect(page.locator('#total')).toHaveText('3 bookings');

    await expect(page.locator('article').first().locator('h3')).toHaveText('Bernardo Salinas');
    await expect(page.locator('article').first().getByTestId('state')).toHaveText('Pending');
});