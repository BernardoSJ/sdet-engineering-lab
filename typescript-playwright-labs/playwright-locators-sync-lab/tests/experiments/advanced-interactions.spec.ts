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

test('INT-01 — Single file upload', async ({ page }) => {
    await page.setContent(uploadPage);
    const file = {
        name: 'booking.txt',
        mimeType: 'text/plain',
        buffer: Buffer.from('Booking information')
    };
    
    await page.locator('#document').setInputFiles(file);
    
    await expect(page.locator('#file-count')).toHaveCount(1);
    const fileName = page.locator('#file-list').textContent();
    console.log(fileName);
});