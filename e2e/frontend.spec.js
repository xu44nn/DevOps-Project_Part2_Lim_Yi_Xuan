require('./playwright-coverage.js');

const { test, expect } = require('@playwright/test');
const fs = require('fs/promises');
const path = require('path');

const BASE_URL = 'http://localhost:3000';
const RECIPES_FILE = path.resolve('utils/recipes.json');

let originalData;

// Prepare test data before each test
test.beforeEach(async () => {
    originalData = await fs.readFile(RECIPES_FILE, 'utf8');

    const initialData = [
        {
            id: 'recipe-1',
            name: 'Egg Fried Rice',
            description: 'Simple fried rice',
            category: 'Lunch',
            ingredients: [
                {
                    name: 'Rice',
                    quantity: 2,
                    unit: 'cups'
                },
                {
                    name: 'Egg',
                    quantity: 2,
                    unit: 'pieces'
                }
            ],
            instructions: 'Fry the rice with eggs.',
            prepTime: 10,
            cookTime: 15,
            servings: 2
        },
        {
            id: 'recipe-2',
            name: 'Tomato Pasta',
            description: 'Pasta with tomato sauce',
            category: 'Dinner',
            ingredients: [
                {
                    name: 'Pasta',
                    quantity: 200,
                    unit: 'g'
                }
            ],
            instructions: 'Cook pasta with tomato sauce.',
            prepTime: 10,
            cookTime: 20,
            servings: 2
        }
    ];

    await fs.writeFile(
        RECIPES_FILE,
        JSON.stringify(initialData, null, 4),
        'utf8'
    );

    console.log('recipes.json initialized');
});

// Restore original recipe data after each test
test.afterEach(async () => {
    if (originalData !== undefined) {
        await fs.writeFile(
            RECIPES_FILE,
            originalData,
            'utf8'
        );
        originalData = undefined;
    }
});

// Open the edit form for Egg Fried Rice
async function openEditForm(page) {
    await page.goto(BASE_URL);

    const recipe = page.locator('.recipe-card')
        .filter({ hasText: 'Egg Fried Rice' });

    await expect(recipe).toBeVisible();

    await recipe.getByRole('button', {
        name: 'Update',
        exact: true
    }).click();

    await expect(
        page.locator('#editRecipeModal')
    ).toBeVisible();
}

test.describe('Update Recipe Frontend Tests', () => {

    // Test 1: Open edit form with existing recipe details
    test('Open edit form with existing recipe details', async ({ page }) => {
        await openEditForm(page);

        await expect(page.locator('#editName'))
            .toHaveValue('Egg Fried Rice');

        await expect(page.locator('#editCategory'))
            .toHaveValue('Lunch');

        await expect(page.locator('#editDescription'))
            .toHaveValue('Simple fried rice');

        await expect(page.locator('#editInstructions'))
            .toHaveValue('Fry the rice with eggs.');

        await expect(page.locator('#editPrepTime'))
            .toHaveValue('10');

        await expect(page.locator('#editCookTime'))
            .toHaveValue('15');

        await expect(page.locator('#editServings'))
            .toHaveValue('2');

        await expect(page.locator('.ingredient-row'))
            .toHaveCount(2);

        await expect(page.locator('.edit-ingredient-name').first())
            .toHaveValue('Rice');

        await expect(page.locator('.edit-ingredient-quantity').first())
            .toHaveValue('2');

        await expect(page.locator('.edit-ingredient-unit').first())
            .toHaveValue('cups');
    });

    // Test 2: Successfully update recipe
    test('Successfully update recipe', async ({ page }) => {
        await openEditForm(page);

        await page.locator('#editName')
            .fill('Chicken Fried Rice');

        await page.locator('#editCategory')
            .selectOption('Dinner');

        await page.locator('#editDescription')
            .fill('Fried rice with chicken');

        await page.locator('#editInstructions')
            .fill('Cook the chicken and fry the rice.');

        await page.locator('#editPrepTime').fill('15');
        await page.locator('#editCookTime').fill('20');
        await page.locator('#editServings').fill('3');

        // Handle success alert
        page.once('dialog', async dialog => {
            expect(dialog.message())
                .toBe('Recipe updated successfully!');

            await dialog.accept();
        });

        await page.getByRole('button', {
            name: 'Save Changes'
        }).click();

        await expect(page.locator('#editRecipeModal'))
            .not.toBeVisible();

        const updatedCard = page.locator('.recipe-card')
            .filter({ hasText: 'Chicken Fried Rice' });

        await expect(updatedCard).toBeVisible();

        await expect(updatedCard)
            .toContainText('Category: Dinner');

        await expect(updatedCard)
            .toContainText('Fried rice with chicken');

        await expect(updatedCard)
            .toContainText('Total Time: 35 minutes');

        await expect(updatedCard)
            .toContainText('Servings: 3');

        // Reload to verify changes were saved
        await page.reload();

        await expect(updatedCard).toBeVisible();

        await expect(page.locator('.recipe-card')
            .filter({ hasText: 'Egg Fried Rice' }))
            .toHaveCount(0);
    });

    // Test 3: Add an ingredient
    test('Add ingredient to existing recipe', async ({ page }) => {
        await openEditForm(page);

        await page.locator('#editAddIngredientBtn').click();

        await expect(page.locator('.ingredient-row'))
            .toHaveCount(3);

        const newIngredient = page.locator('.ingredient-row').last();

        await newIngredient.locator('.edit-ingredient-name')
            .fill('Chicken');

        await newIngredient.locator('.edit-ingredient-quantity')
            .fill('200');

        await newIngredient.locator('.edit-ingredient-unit')
            .selectOption('g');

        page.once('dialog', dialog => dialog.accept());

        await page.getByRole('button', {
            name: 'Save Changes'
        }).click();

        await expect(page.locator('#editRecipeModal'))
            .not.toBeVisible();

        await page.reload();

        const recipe = page.locator('.recipe-card')
            .filter({ hasText: 'Egg Fried Rice' });

        await recipe.getByText('View Recipe Details', {
            exact: true
        }).click();

        await expect(recipe.getByText('200 g Chicken', {
            exact: true
        })).toBeVisible();
    });

    // Test 4: Remove an ingredient
    test('Remove ingredient from existing recipe', async ({ page }) => {
        await openEditForm(page);

        await page.locator('.remove-ingredient').last().click();

        await expect(page.locator('.ingredient-row'))
            .toHaveCount(1);

        page.once('dialog', dialog => dialog.accept());

        await page.getByRole('button', {
            name: 'Save Changes'
        }).click();

        await expect(page.locator('#editRecipeModal'))
            .not.toBeVisible();

        await page.reload();

        const recipe = page.locator('.recipe-card')
            .filter({ hasText: 'Egg Fried Rice' });

        await recipe.getByText('View Recipe Details', {
            exact: true
        }).click();

        await expect(recipe.getByText('2 cups Rice', {
            exact: true
        })).toBeVisible();

        await expect(recipe.getByText('2 pieces Egg', {
            exact: true
        })).toHaveCount(0);
    });

    // Test 5: Cancel recipe update
    test('Cancel recipe update', async ({ page }) => {
        await openEditForm(page);

        await page.locator('#editName')
            .fill('Cancelled Recipe');

        await page.locator('#cancelEditBtn').click();

        await expect(page.locator('#editRecipeModal'))
            .not.toBeVisible();

        await page.reload();

        await expect(page.locator('.recipe-card')
            .filter({ hasText: 'Egg Fried Rice' }))
            .toBeVisible();

        await expect(page.locator('.recipe-card')
            .filter({ hasText: 'Cancelled Recipe' }))
            .toHaveCount(0);
    });

    // Test 6: Reject empty recipe name
    test('Reject empty recipe name', async ({ page }) => {
        await openEditForm(page);

        await page.locator('#editName').fill('');

        await page.getByRole('button', {
            name: 'Save Changes'
        }).click();

        const isValid = await page.locator('#editName')
            .evaluate(input => input.validity.valid);

        expect(isValid).toBe(false);

        await expect(page.locator('#editRecipeModal'))
            .toBeVisible();
    });

    // Test 7: Reject invalid preparation time
    test('Reject invalid preparation time', async ({ page }) => {
        await openEditForm(page);

        await page.locator('#editPrepTime').fill('-1');

        await page.getByRole('button', {
            name: 'Save Changes'
        }).click();

        const isValid = await page.locator('#editPrepTime')
            .evaluate(input => input.validity.valid);

        expect(isValid).toBe(false);

        await expect(page.locator('#editRecipeModal'))
            .toBeVisible();
    });

    // Test 8: Reject invalid cooking time
    test('Reject invalid cooking time', async ({ page }) => {
        await openEditForm(page);

        await page.locator('#editCookTime').fill('-1');

        await page.getByRole('button', {
            name: 'Save Changes'
        }).click();

        const isValid = await page.locator('#editCookTime')
            .evaluate(input => input.validity.valid);

        expect(isValid).toBe(false);

        await expect(page.locator('#editRecipeModal'))
            .toBeVisible();
    });

    // Test 9: Reject invalid servings
    test('Reject invalid servings', async ({ page }) => {
        await openEditForm(page);

        await page.locator('#editServings').fill('0');

        await page.getByRole('button', {
            name: 'Save Changes'
        }).click();

        const isValid = await page.locator('#editServings')
            .evaluate(input => input.validity.valid);

        expect(isValid).toBe(false);

        await expect(page.locator('#editRecipeModal'))
            .toBeVisible();
    });

    // Test 10: Reject invalid ingredient quantity
    test('Reject invalid ingredient quantity', async ({ page }) => {
        await openEditForm(page);

        const quantity = page.locator('.edit-ingredient-quantity')
            .first();

        await quantity.fill('0');

        await page.getByRole('button', {
            name: 'Save Changes'
        }).click();

        const isValid = await quantity
            .evaluate(input => input.validity.valid);

        expect(isValid).toBe(false);

        await expect(page.locator('#editRecipeModal'))
            .toBeVisible();
    });

    // Test 11: Reject recipe without ingredients
    test('Reject recipe without ingredients', async ({ page }) => {
        await openEditForm(page);

        await page.locator('.remove-ingredient').first().click();
        await page.locator('.remove-ingredient').first().click();

        await expect(page.locator('.ingredient-row'))
            .toHaveCount(0);

        await page.getByRole('button', {
            name: 'Save Changes'
        }).click();

        await expect(page.locator('#editMessage'))
            .toHaveText('Please add at least one ingredient.');

        await expect(page.locator('#editRecipeModal'))
            .toBeVisible();
    });

    // Test 12: Reject duplicate recipe name
    test('Reject duplicate recipe name', async ({ page }) => {
        await openEditForm(page);

        await page.locator('#editName').fill('Tomato Pasta');

        await page.getByRole('button', {
            name: 'Save Changes'
        }).click();

        await expect(page.locator('#editMessage'))
            .toHaveText('A recipe with the same name already exists.');

        await expect(page.locator('#editRecipeModal'))
            .toBeVisible();
    });

    // Test 13: Handle server error
    test('Display error message when server fails', async ({ page }) => {
        await openEditForm(page);

        await page.route('**/update-recipe/*', async route => {
            await route.fulfill({
                status: 500,
                contentType: 'application/json',
                body: JSON.stringify({
                    success: false,
                    message: 'An error occurred while updating the recipe.'
                })
            });
        });

        await page.getByRole('button', {
            name: 'Save Changes'
        }).click();

        await expect(page.locator('#editMessage'))
            .toHaveText('An error occurred while updating the recipe.');

        await expect(page.locator('#editRecipeModal'))
            .toBeVisible();
    });

    // Test 14: Handle network error
    test('Display error message when network fails', async ({ page }) => {
        await openEditForm(page);

        await page.route('**/update-recipe/*', async route => {
            await route.abort();
        });

        await page.getByRole('button', {
            name: 'Save Changes'
        }).click();

        await expect(page.locator('#editMessage'))
            .toHaveText('Unable to update recipe. Please try again.');

        await expect(page.locator('#editRecipeModal'))
            .toBeVisible();
    });
});