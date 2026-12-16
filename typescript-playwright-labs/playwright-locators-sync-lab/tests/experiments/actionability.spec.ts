import { test, expect } from '@playwright/test';

test('ACT-01 — Automatic visibility waiting', async ({ page }) => {
    await page.setContent(`
        <button id="submit" hidden>Submit</button>
        <p id="result">Pending</p>
        
        <script>
            const button = document.getElementById('submit');
            setTimeout(() => {
                button.hidden = false;
            }, 1500);

            button.addEventListener('click', () => {
                document.getElementById('result').textContent =
                    'Completed';
            });
         </script>
    `);

    const button = page.getByRole("button", { name: 'Submit' });
    const startTime = Date.now();
    await button.click();
    const totalTime = Date.now() - startTime;
    console.log(`Total time ${totalTime} Ms `);
    await expect(page.locator('#result')).toHaveText('Completed');
});

test('ACT-02 — Insufficient action timeout', async ({ page }) => {
    await page.setContent(`
        <button id="submit" hidden>Submit</button>
        <p id="result">Pending</p>
        
        <script>
            const button = document.getElementById('submit');
            setTimeout(() => {
                button.hidden = false;
            }, 1500);

            button.addEventListener('click', () => {
                document.getElementById('result').textContent =
                    'Completed';
            });
         </script>
    `);

    const button = page.getByRole("button", { name: 'Submit' });
    const startTime = Date.now();
    await button.click({ timeout: 500 });
    const totalTime = Date.now() - startTime;
    console.log(`Total time ${totalTime} Ms `);
    await expect(page.locator('#result')).toHaveText('Completed');
});

test('ACT-03 — Editable input', async ({ page }) => {
    await page.setContent(`
        <label for="customer">Customer Name</label>
        <input id="customer" readonly />
        
        <script>
            setTimeout(() => {
                document.getElementById('customer').readOnly =
                false;
            }, 1500);
        </script>
    `);

    const input = page.getByLabel('Customer Name');
    const isInputVisible = await input.isVisible();
    const isInputEnabled = await input.isEnabled();
    const isInputEditable = await input.isEditable();

    console.log('Is the input visible? ' + isInputVisible);
    console.log('Is the input enabled? ' + isInputEnabled);
    console.log('Is the input editable? ' + isInputEditable);
    let customer: string = 'Bernardo';
    await input.fill(customer);
    await expect(input).toHaveValue(customer);
});

test('ACT-04 — Enabled but not editable', async ({ page }) => {
    await page.setContent(`
        <label for="customer">Customer Name</label>
        <input id="customer" readonly />
    `);

    const input = page.getByLabel('Customer Name');
    const isInputVisible = await input.isVisible();
    const isInputEnabled = await input.isEnabled();
    const isInputEditable = await input.isEditable();

    console.log('Is the input visible? ' + isInputVisible);
    console.log('Is the input enabled? ' + isInputEnabled);
    console.log('Is the input editable? ' + isInputEditable);
    let customer: string = 'Bernardo';
    await input.fill(customer, { timeout: 1000 });
    await expect(input).toHaveValue(customer);
});

test('ACT-05 — Automatic overlay waiting', async ({ page }) => {
    await page.setContent(`
        <button id="submit">Submit</button>
        <p id="result">Pending</p>

        <div id="overlay" style="
            position: fixed;
            inset: 0;
            background: rgba(0, 0, 0, 0.3);
            z-index: 1000;
        ">
            Loading...
        </div>

        <script>
            document.getElementById('submit')
            .addEventListener('click', () => {
                document.getElementById('result')
                    .textContent = 'Completed';
            });

            setTimeout(() => {
                document.getElementById('overlay').remove();
            }, 1500);
        </script>
    `);

    const submitButton = page.getByRole('button', { name: 'Submit' });
    const resultText = page.locator('#result');
    const overlayDiv = page.locator('#overlay');
    await submitButton.click();
    await expect(resultText).toHaveText('Completed');
    const isOverlayVisible = await overlayDiv.isVisible();
    await expect(isOverlayVisible).toBeFalsy();
});

test('ACT-06 — Permanent overlay', async ({ page }) => {
    await page.setContent(`
        <button id="submit">Submit</button>
        <p id="result">Pending</p>

        <div id="overlay" style="
            position: fixed;
            inset: 0;
            background: rgba(0, 0, 0, 0.3);
            z-index: 1000;
        ">
            Loading...
        </div>

        <script>
            document.getElementById('submit')
            .addEventListener('click', () => {
                document.getElementById('result')
                    .textContent = 'Completed';
            });
        </script>
    `);

    const submitButton = page.getByRole('button', { name: 'Submit' });
    const resultText = page.locator('#result');
    const overlayDiv = page.locator('#overlay');
    await submitButton.click({ timeout: 1000 });
    await expect(resultText).toHaveText('Completed');
    const isOverlayVisible = await overlayDiv.isVisible();
    await expect(isOverlayVisible).toBeFalsy();
});

test('ACT-07 — Forced click', async ({ page }) => {
    await page.setContent(`
        <button id="submit">Submit</button>
        <p id="result">Pending</p>

        <div id="overlay" style="
            position: fixed;
            inset: 0;
            background: rgba(0, 0, 0, 0.3);
            z-index: 1000;
        ">
            Loading...
        </div>

        <script>
            document.getElementById('submit')
            .addEventListener('click', () => {
                document.getElementById('result')
                    .textContent = 'Completed';
            });

            document.addEventListener('click', event => {
                document.body.setAttribute(
                'data-click-target',
                event.target.id
                );
            }, true);
        </script>
    `);

    const submitButton = page.getByRole('button', { name: 'Submit' });
    const resultText = page.locator('#result');
    const overlayDiv = page.locator('#overlay');
    await submitButton.click({ force: true, timeout: 1000 });
    const clickedElement = await page.locator('body').getAttribute('data-click-target');
    console.log('Actual click target:', clickedElement);
    await expect(resultText).toHaveText('Completed', { timeout: 1000 });
    const isOverlayVisible = await overlayDiv.isVisible();
    await expect(isOverlayVisible).toBeFalsy();
});

test('ACT-08 — Moving element', async ({ page }) => {
    await page.setContent(`
        <style>
            @keyframes move {
                0% {
                    transform: translate(0, 0);
                }
                50% {
                    transform: translate(220px, 80px);
                }
                100% {
                    transform: translate(0, 0);
                }
            }

            #moving-btn {
                position: relative;
                padding: 10px 18px;
                animation: move 2s linear;
            }
        </style>

        <button id="moving-btn">Move & Click</button>
        <p id="status">Waiting</p>

        <script>
            const startTime = performance.now();
            document.getElementById('moving-btn')
            .addEventListener('click', () => {
                const elapsedMs = Math.round(performance.now() - startTime);
                document.getElementById('status').textContent = \`Clicked at \${elapsedMs}ms\`;
            });
        </script>
    `);

    const button = page.getByRole('button', { name: 'Move & Click' });
    const status = page.locator('#status');

    await button.click({ timeout: 5000 });

    await expect(status).toHaveText(/^Clicked at \d+ms$/);
});

test('ACT-09 — Trial click', async ({ page }) => {
    await page.setContent(`
        <button id="action-btn">Run Action</button>
        <p id="status">Initial</p>

        <script>
            document.getElementById('action-btn')
                .addEventListener('click', () => {
                    document.getElementById('status').textContent = 'Clicked';
            });
        </script>
    `);

    const button = page.getByRole('button', { name: 'Run Action' });
    const status = page.locator('#status');

    await button.click({ trial: true });
    await expect(status).toHaveText('Initial');

    await button.click();
    await expect(status).toHaveText('Clicked');
});