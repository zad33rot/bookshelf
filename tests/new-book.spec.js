const { test, expect } = require('@playwright/test');
const { NewBookPage, mockCreateBookSuccess } = require('../pages/NewBookPage');
const { mockBooksList } = require('../pages/BooksPage');

test.describe('Страница новой книги', () => {
  test('Успешное создание → редирект на /books.html', async ({ page }) => {
    const newBookPage = new NewBookPage(page);
    await mockCreateBookSuccess(page, { id: 3, title: 'DDD', author: 'Eric Evans', year: 2003 });
    await mockBooksList(page, []);
    await newBookPage.goto();

    await newBookPage.fill({ title: 'DDD', author: 'Eric Evans', year: 2003 });
    await newBookPage.submitForm();

    await expect(page).toHaveURL(/\/books\.html$/);
  });

  test('POST уходит с правильным телом, year — число', async ({ page }) => {
    const newBookPage = new NewBookPage(page);
    await mockCreateBookSuccess(page, { id: 3, title: 'DDD', author: 'Eric Evans', year: 2003 });
    await mockBooksList(page, []);
    await newBookPage.goto();

    await newBookPage.fill({ title: 'DDD', author: 'Eric Evans', year: 2003 });

    const requestPromise = page.waitForRequest(
      (req) => req.url().endsWith('/api/books') && req.method() === 'POST'
    );
    await newBookPage.submitForm();
    const request = await requestPromise;

    expect(request.postDataJSON()).toEqual({ title: 'DDD', author: 'Eric Evans', year: 2003 });
    expect(typeof request.postDataJSON().year).toBe('number');
  });
});
