import { test, expect } from '@playwright/test';

async function simulateOperation(operationName: string, delay: number = 2000): Promise<string> {
    console.log(`[Operation] ${operationName} started`);

    await new Promise<void>((resolve) => {
        setTimeout(() => {
            resolve();
        }, delay);
    });
    
    console.log(`[Operation] ${operationName} completed`);
    return operationName;
}

test('ASYNC-01 - Sequential execution', async () => {
    const startTime = Date.now();
    const operationA = await simulateOperation("Operation A", 1000);
    const operationB = await simulateOperation("Operation B", 500);
    const operationC = await simulateOperation("Operation C", 1500);
    const totalTime = Date.now() - startTime;
    console.log(`Sequential total time ${totalTime} Ms `);

    expect([operationA, operationB, operationC]).toEqual([
    'Operation A',
    'Operation B',
    'Operation C',
  ]);
});

test('ASYNC-02 - Concurrent execution', async () => {
    const startTime = Date.now();
    const results = await Promise.all([
        simulateOperation('Operation A', 1000),
        simulateOperation('Operation B', 500),
        simulateOperation('Operation C', 1500),
    ]);

    const totalTime = Date.now() - startTime;
    console.log(`Promise total time ${totalTime} Ms `);

    expect(results).toEqual([
    'Operation A',
    'Operation B',
    'Operation C',
  ]);
});

test('ASYNC-03 - Operation without awaiting completion', async ({page}) => {
    await page.setContent(`
    <button id="submit" disabled>Submit</button>
    <p id="status">Pending</p>

    <script>
        const button = document.getElementById('submit');

        setTimeout(() => {
            button.disabled = false;
        }, 1000);

        button.addEventListener('click', () => {
            document.getElementById('status').textContent =
                'Completed';
        });
    </script>`);

    const clickPromise = page.getByRole('button', { name: 'Submit' }).click();
    console.log('Click requested');
    const status = await page.locator('#status').textContent();
    console.log('Current Status:', status);
    await clickPromise;
    expect(status).toEqual('Completed');
});

test('ASYNC-04 - Correct async execution', async ({page}) => {
     await page.setContent(`
        <button id="submit" disabled>Submit</button>
        <p id="status">Pending</p>
        <script>
            const button = document.getElementById('submit');
            setTimeout(() => {
                button.disabled = false;
            }, 1000);
            
            button.addEventListener('click', () => {
            document.getElementById('status').textContent =
                'Completed';
            });
        </script>`
     );

    const clickPromise = await page.getByRole('button', { name: 'Submit' }).click();
    console.log('Click requested');
    const status = await page.locator('#status').textContent();
    console.log('Current Status:', status);
    await clickPromise;
    expect(status).toEqual('Completed');
});

test('ASYNC-05 — Independent operations', async ({page}) => {
    await page.setContent(`
        <h1>Booking Details</h1>
        <p id="customer">Alex Smith</p>
        <p id="price">250</p>
        <p id="status">Confirmed</p>
    `);

    const [customer, price, status] = await Promise.all([
        page.locator("#customer").textContent(),
        page.locator("#price").textContent(),
        page.locator("#status").textContent()
    ]);

    expect(customer?.trim()).toBe('Alex Smith');
    expect(price?.trim()).toBe('250');
    expect(status?.trim()).toBe('Confirmed');
});

test('ASYNC-06 — Dependent operations Sequential', async ({page}) => {
    await page.setContent(`
        <input id="username" />
        <button id="submit">Submit</button>
        <p id="result"></p>
        <script>
            document.getElementById('submit')
                .addEventListener('click', () => {
                    const username = document.getElementById('username').value;
                    document.getElementById('result').textContent = username;
                });
        </script>
    `);

    await page.locator('#username').fill('Bernardo');
    await page.locator('#submit').click();

    const result = await page.locator('#result').textContent();
    expect(result).toBe('Bernardo');
});

test('ASYNC-06 — Dependent operations Concurrent', async ({page}) => {
    await page.setContent(`
        <input id="username" />
        <button id="submit">Submit</button>
        <p id="result"></p>
        <script>
            document.getElementById('submit')
                .addEventListener('click', () => {
                    const username = document.getElementById('username').value;
                    document.getElementById('result').textContent = username;
                });
        </script>
    `);

    await Promise.all([
        page.locator('#username').fill('Bernardo'),
        page.locator('#submit').click()]);

    const result = await page.locator('#result').textContent();
    expect(result).toBe('Bernardo');
});