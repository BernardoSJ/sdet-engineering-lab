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
    const buttonReplace = page.locator('#replace');
    await buttonReplace.click();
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

test('DOM-03 — Same element, different content', async ({ page }) => {
    await page.setContent(pageToLoad);
    const buttonElementHandle = await page.locator('#submit').elementHandle();
    const buttonLocator = page.locator('#submit');

    const buttonReplace = page.locator('#replace');
    await buttonReplace.click();

    const textFromElementHandle = await buttonElementHandle!.textContent();
    const textFromLocator = await buttonLocator.textContent();

    console.log('Text from ElementHandle: ' + textFromElementHandle);
    console.log('Text from Locator: ' + textFromLocator);
});

test('DOM-04 — Element removal and reinsertion', async ({ page }) => {
    await page.setContent(pageToLoad);
    const buttonElementHandle = await page.locator('#submit').elementHandle();
    const buttonLocator = page.locator('#submit');

    const buttonReplace = page.locator('#replace');
    await buttonReplace.click();

    const textFromElementHandle = await buttonElementHandle!.textContent();
    const textFromLocator = await buttonLocator.textContent();

    console.log('Text from ElementHandle: ' + textFromElementHandle);
    console.log('Text from Locator: ' + textFromLocator);
});