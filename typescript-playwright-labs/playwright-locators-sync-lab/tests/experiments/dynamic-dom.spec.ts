import { test, expect } from '@playwright/test';

const pageToLoad = `
    <button id="replace">Replace Button</button>

    <button id="submit">Submit</button>

    <p id="result">Pending</p>

    <script>
        const replaceButton =
            document.getElementById('replace');

        replaceButton.addEventListener('click', () => {

            const oldButton =
                document.getElementById('submit');

            const newButton =
                document.createElement('button');

            newButton.id = 'submit';
            newButton.textContent = 'Submit';

            newButton.addEventListener('click', () => {
                document.getElementById('result')
                    .textContent = 'New button clicked';
            });

            oldButton.replaceWith(newButton);
        });
    </script>
`;

test('DOM-01 — ElementHandle after DOM replacement', async ({ page }) => {
    await page.setContent(pageToLoad);
    const buttonHandle = await page.locator('#submit').elementHandle();
    const isConnectedBefore = await buttonHandle.evaluate(
        element => element.isConnected
    );
    console.log('Connected before:', isConnectedBefore);
    const buttonReplace = page.locator('#replace');
    await buttonReplace.click();
    const isConnectedAfter = await buttonHandle.evaluate(
         element => element.isConnected
    );
    console.log('Connected after:', isConnectedAfter);
    await buttonHandle.click();
});

test('DOM-02 — Locator after DOM replacement', async ({ page }) => {
    await page.setContent(pageToLoad);
    const buttonLocator = page.locator('#submit');
    const buttonReplace = page.locator('#replace');
    await buttonReplace.click();
    await buttonLocator.click();
    await expect(page.locator('#result')).toHaveText('New button clicked');
});

test('DOM-03A — Reading a detached element', async ({ page }) => {
    await page.setContent(pageToLoad);
    const buttonElementHandle = await page.locator('#submit').elementHandle();
    const buttonLocator = page.locator('#submit');

    const buttonReplace = page.locator('#replace');
    await buttonReplace.click();

    const textFromElementHandle = await buttonElementHandle.textContent();
    const textFromLocator = await buttonLocator.textContent();

    console.log('Text from ElementHandle: ' + textFromElementHandle);
    console.log('Text from Locator: ' + textFromLocator);
});

test('DOM-03B — Same element, different content', async ({ page }) => {
    await page.setContent(`
        <button id="replace">Update Text</button>

        <button id="submit">Submit</button>

        <script>
            document.getElementById('replace')
                .addEventListener('click', () => {

                    const button =
                        document.getElementById('submit');

                    button.textContent = 'Updated Submit';
                });
        </script>
    `);

    const buttonLocator = page.locator('#submit');

    const buttonHandle = await buttonLocator.elementHandle();

    await page.locator('#replace').click();

    const textFromHandle = await buttonHandle.textContent();
    const textFromLocator = await buttonLocator.textContent();

    const isConnected = await buttonHandle.evaluate(
            element => element.isConnected
    );

    console.log('ElementHandle:', textFromHandle);
    console.log('Locator:', textFromLocator);
    console.log('Connected:', isConnected);

    expect(textFromHandle).toBe('Updated Submit');
    expect(isConnected).toBe(true);

    await expect(buttonLocator).toHaveText('Updated Submit');
});

test('DOM-04 — Element removal and reinsertion', async ({ page }) => {
    await page.setContent(`
        <button id="replace">Replace Button</button>

        <button id="submit">Submit</button>

        <p id="result">Pending</p>

        <script>
            const replaceButton = document.getElementById('replace');

            replaceButton.addEventListener('click', () => {

            const oldButton =
                document.getElementById('submit');

            if (oldButton) {
                oldButton.remove();
            }

            setTimeout(() => {
                const newButton =
                    document.createElement('button');

                newButton.id = 'submit';
                newButton.textContent = 'Submit';

                newButton.addEventListener('click', () => {
                    document.getElementById('result')
                        .textContent = 'New button clicked';
                });

                document.body.appendChild(newButton);
            }, 1500);
            });
        </script>
  `);

    const submitButton = page.locator('#submit');
    await page.getByRole('button', { name: 'Replace Button' }).click();
    await submitButton.click({ timeout: 5000 });
    await expect(page.locator('#result')).toHaveText('New button clicked');
});

test('DOM-05 — Same node, different locator', async ({ page }) => {
    await page.setContent(`
        <button id="update">Update Button</button>
        <button id="submit">Submit</button>

        <script>
            document.getElementById('update')
                .addEventListener('click', () => {

                    const button = document.getElementById('submit');
                    button.id = 'updated-submit';
                    button.textContent = 'Updated Submit';
                });
        </script>
    `);

    const buttonLocator = page.locator('#submit');
    const buttonHandle = await buttonLocator.elementHandle();

    const updatedButtonLocator = page.locator('#updated-submit');

    await page.locator('#update').click();

    const buttonHandleText = await buttonHandle.textContent();

    const handleIsConnected = await buttonHandle.evaluate(
        element => element.isConnected
    );

    const isSameNode = await buttonHandle.evaluate(
        element => element === document.getElementById('updated-submit')
    );

    expect(handleIsConnected).toBe(true);
    expect(isSameNode).toBe(true);
    expect(buttonHandleText).toBe('Updated Submit');
    await expect(buttonLocator).toHaveCount(0);
    await expect(updatedButtonLocator).toHaveText('Updated Submit');
});