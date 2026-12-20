import { test, expect } from '@playwright/test';

const uploadPage = `
    <h1>Booking Documents</h1>

    <label for="document">Upload Document</label>

    <input
        id="document"
        type="file"
        multiple
    />

    <p id="file-count">0</p>

    <ul id="file-list"></ul>

    <script>
        const input = document.getElementById('document');

        input.addEventListener('change', () => {

            const list = document.getElementById('file-list');

            list.replaceChildren();

            document.getElementById('file-count')
                .textContent = String(input.files.length);

            for (const file of input.files) {
                const item = document.createElement('li');

                item.textContent = file.name;

                list.appendChild(item);
            }
        });
    </script>
`;

const datesPage = `
    <h1>Booking Dates</h1>

    <label for="checkin">Check-in</label>
    <input type="date" id="checkin" />

    <label for="checkout">Check-out</label>
    <input type="date" id="checkout" />

    <button id="validate">Validate Dates</button>

    <p id="result"></p>

    <script>
        document.getElementById('validate')
            .addEventListener('click', () => {

                const checkin =
                    document.getElementById('checkin').value;

                const checkout =
                    document.getElementById('checkout').value;

                const result =
                    document.getElementById('result');

                if (!checkin || !checkout) {
                    result.textContent = 'Missing dates';
                } else if (checkout <= checkin) {
                    result.textContent = 'Invalid date range';
                } else {
                    result.textContent = 'Valid date range';
                }
            });
    </script>
`;

const popupPage = `
    <h1>Booking Management</h1>

    <button id="preview">Open Booking Preview</button>

    <p id="status">Pending</p>

    <script>
        document.getElementById('preview')
            .addEventListener('click', () => {

                const popup = window.open('', '_blank');

                popup.document.title = 'Booking Preview';

                popup.document.body.innerHTML =
                    '<h1>Booking Details</h1>' +
                    '<p>Customer: Alex Smith</p>' +
                    '<p>Total: $250</p>' +
                    '<button id="confirm">Confirm</button>';

                popup.document.getElementById('confirm')
                    .addEventListener('click', () => {

                        document.getElementById('status')
                            .textContent = 'Confirmed';

                        popup.close();
                    });
            });
    </script>
`;

const iframePage = `
    <h1>Booking Management</h1>

    <label>
        Customer Name
        <input id="customer" value="Main Customer" />
    </label>

    <iframe
        id="booking-frame"
        title="Booking Details"
        srcdoc="
            <h2>Booking Details</h2>

            <label>
                Customer Name
                <input id='customer' />
            </label>

            <button id='save'
                onclick='document.querySelector(&quot;p&quot;)
                    .textContent = document.querySelector(&quot;input&quot;).value'>
                Save
            </button>

            <p></p>
        ">
    </iframe>
`;

type DateScenario = {
    id: string;
    description: string;
    checkIn: string;
    checkOut: string;
    expectedMessage:
        | 'Valid date range'
        | 'Invalid date range'
        | 'Missing dates';
};

const dateScenarios: DateScenario[] = [
    {
        id: 'INT-04',
        description: 'Valid date range',
        checkIn: '2027-01-10',
        checkOut: '2027-01-15',
        expectedMessage: 'Valid date range'
    },
    {
        id: 'INT-05',
        description: 'Invalid date range',
        checkIn: '2027-01-15',
        checkOut: '2027-01-10',
        expectedMessage: 'Invalid date range'
    },
    {
        id: 'INT-06A',
        description: 'Boundary values',
        checkIn: '2027-01-15',
        checkOut: '2027-01-15',
        expectedMessage: 'Invalid date range'
    },
    {
        id: 'INT-06B',
        description: 'Missing values A',
        checkIn: '2027-01-15',
        checkOut: '',
        expectedMessage: 'Missing dates'
    },
    {
        id: 'INT-06C',
        description: 'Missing Values B',
        checkIn: '',
        checkOut: '2027-01-15',
        expectedMessage: 'Missing dates'
    },
    {
        id: 'INT-06D',
        description: 'Both Missing Values',
        checkIn: '',
        checkOut: '',
        expectedMessage: 'Missing dates'
    },
];

test('INT-01 — Single file upload', async ({ page }) => {
    await page.setContent(uploadPage);
    const file = {
        name: 'booking.txt',
        mimeType: 'text/plain',
        buffer: Buffer.from('Booking information')
    };
    
    await page.getByLabel('Upload Document').setInputFiles(file);
    
    await expect(page.locator('#file-count')).toHaveText('1');

    const fileItem = page.locator('#file-list li');
    await expect(fileItem).toHaveCount(1);
    await expect(fileItem).toHaveText('booking.txt');
    await expect(fileItem).toBeVisible();
});

test('INT-02 — Multiple file upload', async ({ page }) => {
    await page.setContent(uploadPage);
    const files = [
        {
            name: 'booking.txt',
            mimeType: 'text/plain',
            buffer: Buffer.from('Booking information')
        },
        {
            name: 'customer.txt',
            mimeType: 'text/plain',
            buffer: Buffer.from('Customer information')
        },
        {
            name: 'reservation.json',
            mimeType: 'application/json',
            buffer: Buffer.from(JSON.stringify({ id: 1, customerName: 'NoName' }))
        }
    ];
    
    await page.getByLabel('Upload Document').setInputFiles(files);
    
    await expect(page.locator('#file-count')).toHaveText('3');

    const fileItems = page.locator('#file-list li');
    await expect(fileItems).toHaveCount(3);
    await expect(fileItems).toHaveText(['booking.txt', 'customer.txt', 'reservation.json']);
    const count = await fileItems.count();
    for (let i = 0; i < count; i++) {
        await expect(fileItems.nth(i)).toBeVisible();
    }
});

test('INT-03 — Remove uploaded files', async ({ page }) => {
    await page.setContent(uploadPage);

    const files = [
        {
            name: 'booking.txt',
            mimeType: 'text/plain',
            buffer: Buffer.from('Booking information')
        },
        {
            name: 'customer.txt',
            mimeType: 'text/plain',
            buffer: Buffer.from('Customer information')
        }
    ];

    const fileInput = page.getByLabel('Upload Document');
    
    await fileInput.setInputFiles(files);
    
    await expect(page.locator('#file-count')).toHaveText('2');

    const fileItems = page.locator('#file-list li');
    await expect(fileItems).toHaveCount(2);
    await expect(fileItems).toHaveText(['booking.txt', 'customer.txt']);
    const count = await fileItems.count();
    for (let i = 0; i < count; i++) {
        await expect(fileItems.nth(i)).toBeVisible();
    }
    await fileInput.setInputFiles([]);

    await expect(fileInput).toHaveValue('');
    await expect(page.locator('#file-count')).toHaveText('0');
    await expect(fileItems).toHaveCount(0);
});


for (const scenario of dateScenarios) {

    test(`${scenario.id} — ${scenario.description}`,
        async ({ page }) => {

        await page.setContent(datesPage);

        const checkIn = page.locator('#checkin');
        const checkOut = page.locator('#checkout');
        const validateDates = page.locator('#validate');
        const result = page.locator('#result');

        await checkIn.fill(scenario.checkIn);
        await checkOut.fill(scenario.checkOut);

        await expect(checkIn).toHaveValue(scenario.checkIn);
        await expect(checkOut).toHaveValue(scenario.checkOut);


        await validateDates.click();
        await expect(result).toHaveText(scenario.expectedMessage);

    });
}

test('INT-07 — Open and validate popup', async ({ page, context }) => {
    await page.setContent(popupPage);

    const [popup] = await Promise.all([
        page.waitForEvent('popup'),
        page.locator('#preview').click(),
    ]);

    await expect(popup).toHaveTitle('Booking Preview');
    await expect(popup.getByRole('heading', { name: 'Booking Details' })).toBeVisible();


    await expect(popup.getByText('Customer: Alex Smith')).toBeVisible();
    await expect(popup.getByText('Total: $250')).toBeVisible();

    expect(context.pages()).toHaveLength(2);

    await popup.close();
    expect(context.pages()).toHaveLength(1);
});

test('INT-08 — Interaction between pages', async ({ page, context }) => {
    await page.setContent(popupPage);

    const popupPromise = page.waitForEvent('popup');
    await page.locator('#preview').click();
    const popup = await popupPromise;

    await popup.waitForLoadState('domcontentloaded');

    const closePromise = popup.waitForEvent('close');
    await Promise.all([
        closePromise,
        popup.locator('#confirm').click(),
    ]);

    expect(popup.isClosed()).toBe(true);
    await expect.poll(() => context.pages().length).toBe(1);
    await expect(page.locator('#status')).toHaveText('Confirmed');
});

test('INT-09 — Locator outside iframe', async ({ page }) => {
    await page.setContent(iframePage);

    const saveOutsideIframe = page.getByRole('button', { name: 'Save' });

    await expect(saveOutsideIframe).toHaveCount(0);

    const bookingFrame = page.frameLocator('#booking-frame');

    await expect(bookingFrame.getByRole('button', { name: 'Save' })).toBeVisible();
});

test('INT-10 — Interaction inside iframe', async ({ page }) => {
    await page.setContent(iframePage);

    const bookingFrame = page.frameLocator('#booking-frame');

    const frameCustomerInput = bookingFrame.locator('#customer');
    await frameCustomerInput.fill('Bernardo Salinas');

    await bookingFrame.getByRole('button', { name: 'Save' }).click();

    const frameOutput = bookingFrame.locator('p');
    await expect(frameOutput).toBeVisible();
    await expect(frameOutput).toHaveText('Bernardo Salinas');

    await expect(page.locator('#customer')).toHaveValue('Main Customer');
});