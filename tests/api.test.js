const request = require('supertest');
const { app, server } = require('../index');
const fs = require('fs').promises;
const path = require('path');

const RECIPES_FILE = path.join('utils', 'recipes.json');

let originalData;
let originalFileExists = false;
let backupReady = false;

// Back up original recipe data
beforeAll(async () => {
    try {
        originalData = await fs.readFile(RECIPES_FILE, 'utf8');
        originalFileExists = true;
    } catch (error) {
        if (error.code !== 'ENOENT') {
            throw error;
        }
    }
    backupReady = true;
});

// Restore original data and close server
afterAll(async () => {
    try {
        if (backupReady) {
            if (originalFileExists) {
                await fs.writeFile(RECIPES_FILE, originalData, 'utf8');
            } else {
                await fs.rm(RECIPES_FILE, { force: true });
            }
        }
    } finally {
        await new Promise(resolve => server.close(resolve));
    }
});

describe('Update Recipe API', () => {
    let recipeId;
    let updatedRecipe;
    let testRecipes;

    // Prepare fresh recipe data before each test
    beforeEach(async () => {
        recipeId = 'api-test-1';

        testRecipes = [
            {
                id: recipeId,
                name: 'Egg Fried Rice',
                description: 'Simple fried rice',
                category: 'Main Course',
                ingredients: [
                    {
                        name: 'Rice',
                        quantity: 2,
                        unit: 'cups'
                    }
                ],
                instructions: 'Fry the rice with eggs.',
                prepTime: 10,
                cookTime: 15,
                servings: 2
            },
            {
                id: 'api-test-2',
                name: 'Tomato Pasta',
                description: 'Pasta with tomato sauce',
                category: 'Main Course',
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

        updatedRecipe = {
            name: 'Chicken Fried Rice',
            description: 'Fried rice with chicken',
            category: 'Main Course',
            ingredients: [
                {
                    name: 'Rice',
                    quantity: 2,
                    unit: 'cups'
                },
                {
                    name: 'Chicken',
                    quantity: 200,
                    unit: 'g'
                }
            ],
            instructions: 'Cook the chicken and fry the rice.',
            prepTime: 15,
            cookTime: 20,
            servings: 3
        };

        await fs.writeFile(
            RECIPES_FILE,
            JSON.stringify(testRecipes, null, 4),
            'utf8'
        );
    });

    // Test 1: Successfully update an existing recipe
    it('PUT /update-recipe/:id should update recipe', async () => {
        const res = await request(app)
            .put(`/update-recipe/${recipeId}`)
            .send(updatedRecipe);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.message).toBe('Recipe updated successfully.');
        expect(res.body.recipe).toEqual({
            id: recipeId,
            ...updatedRecipe
        });

        // Verify that the updated recipe is saved
        const data = await fs.readFile(RECIPES_FILE, 'utf8');
        const recipes = JSON.parse(data);

        expect(recipes[0]).toEqual({
            id: recipeId,
            ...updatedRecipe
        });

        // Ensure the other recipe remains unchanged
        expect(recipes[1]).toEqual(testRecipes[1]);
    });

    // Test 2: Update a recipe that does not exist
    it('PUT should return 404 when recipe is not found', async () => {
        const res = await request(app)
            .put('/update-recipe/invalid-id')
            .send(updatedRecipe);

        expect(res.status).toBe(404);
        expect(res.body.success).toBe(false);
        expect(res.body.message).toBe('Recipe not found.');
    });

    // Test 3: Reject empty required fields
    it.each([
        'name',
        'description',
        'category',
        'instructions'
    ])('PUT should reject empty %s', async (field) => {
        updatedRecipe[field] = '';

        const res = await request(app)
            .put(`/update-recipe/${recipeId}`)
            .send(updatedRecipe);

        expect(res.status).toBe(400);
        expect(res.body.success).toBe(false);
        expect(res.body.message).toBe(
            'Please provide all required recipe details.'
        );
    });

    // Test 4: Reject invalid preparation and cooking times
    it.each([
        ['prepTime', -1],
        ['prepTime', 1.5],
        ['prepTime', '10'],
        ['cookTime', -1],
        ['cookTime', 1.5],
        ['cookTime', '20']
    ])('PUT should reject invalid %s: %s', async (field, value) => {
        updatedRecipe[field] = value;

        const res = await request(app)
            .put(`/update-recipe/${recipeId}`)
            .send(updatedRecipe);

        expect(res.status).toBe(400);
        expect(res.body.success).toBe(false);
        expect(res.body.message).toBe(
            'Preparation time and cooking time must be non-negative whole numbers.'
        );
    });

    // Test 5: Reject invalid servings
    it.each([
        0,
        -1,
        1.5,
        '3'
    ])('PUT should reject invalid servings: %s', async (value) => {
        updatedRecipe.servings = value;

        const res = await request(app)
            .put(`/update-recipe/${recipeId}`)
            .send(updatedRecipe);

        expect(res.status).toBe(400);
        expect(res.body.success).toBe(false);
        expect(res.body.message).toBe(
            'Servings must be a whole number of at least 1.'
        );
    });

    // Test 6: Reject empty or invalid ingredient lists
    it.each([
        [[]],
        [null],
        ['Rice']
    ])('PUT should reject invalid ingredient list: %j', async (value) => {
        updatedRecipe.ingredients = value;

        const res = await request(app)
            .put(`/update-recipe/${recipeId}`)
            .send(updatedRecipe);

        expect(res.status).toBe(400);
        expect(res.body.success).toBe(false);
        expect(res.body.message).toBe(
            'At least one ingredient is required.'
        );
    });

    // Test 7: Reject invalid ingredient details
    it.each([
        { name: '', quantity: 2, unit: 'cups' },
        { name: 'Rice', quantity: 0, unit: 'cups' },
        { name: 'Rice', quantity: -1, unit: 'cups' },
        { name: 'Rice', quantity: '2', unit: 'cups' },
        { name: 'Rice', quantity: 2, unit: '' },
        null
    ])('PUT should reject invalid ingredient: %j', async (ingredient) => {
        updatedRecipe.ingredients = [ingredient];

        const res = await request(app)
            .put(`/update-recipe/${recipeId}`)
            .send(updatedRecipe);

        expect(res.status).toBe(400);
        expect(res.body.success).toBe(false);
        expect(res.body.message).toBe(
            'Please provide valid details for all ingredients.'
        );
    });

    // Test 8: Reject duplicate recipe names
    it('PUT should return 409 for duplicate recipe name', async () => {
        updatedRecipe.name = 'Tomato Pasta';

        const res = await request(app)
            .put(`/update-recipe/${recipeId}`)
            .send(updatedRecipe);

        expect(res.status).toBe(409);
        expect(res.body.success).toBe(false);
        expect(res.body.message).toBe(
            'A recipe with the same name already exists.'
        );

        // Verify that the original data remains unchanged
        const data = await fs.readFile(RECIPES_FILE, 'utf8');
        expect(JSON.parse(data)).toEqual(testRecipes);
    });

    // Test 9: Allow recipe to retain its original name
    it('PUT should allow the original recipe name', async () => {
        updatedRecipe.name = 'Egg Fried Rice';

        const res = await request(app)
            .put(`/update-recipe/${recipeId}`)
            .send(updatedRecipe);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.recipe.name).toBe('Egg Fried Rice');
    });

    // Test 10: Accept valid boundary values
    it('PUT should accept valid boundary values', async () => {
        updatedRecipe.prepTime = 0;
        updatedRecipe.cookTime = 0;
        updatedRecipe.servings = 1;
        updatedRecipe.ingredients[0].quantity = 0.01;

        const res = await request(app)
            .put(`/update-recipe/${recipeId}`)
            .send(updatedRecipe);

        expect(res.status).toBe(200);
        expect(res.body.recipe.prepTime).toBe(0);
        expect(res.body.recipe.cookTime).toBe(0);
        expect(res.body.recipe.servings).toBe(1);
        expect(res.body.recipe.ingredients[0].quantity).toBe(0.01);
    });

    // Test 11: Trim unnecessary whitespace
    it('PUT should trim whitespace from recipe details', async () => {
        updatedRecipe.name = '  Chicken Fried Rice  ';
        updatedRecipe.description = '  Fried rice with chicken  ';
        updatedRecipe.category = '  Main Course  ';
        updatedRecipe.instructions = '  Fry the rice.  ';
        updatedRecipe.ingredients[0].name = '  Rice  ';
        updatedRecipe.ingredients[0].unit = '  cups  ';

        const res = await request(app)
            .put(`/update-recipe/${recipeId}`)
            .send(updatedRecipe);

        expect(res.status).toBe(200);
        expect(res.body.recipe.name).toBe('Chicken Fried Rice');
        expect(res.body.recipe.description).toBe('Fried rice with chicken');
        expect(res.body.recipe.category).toBe('Main Course');
        expect(res.body.recipe.instructions).toBe('Fry the rice.');
        expect(res.body.recipe.ingredients[0].name).toBe('Rice');
        expect(res.body.recipe.ingredients[0].unit).toBe('cups');
    });

    // Test 12: Handle missing recipe file
    it('PUT should return 404 when recipe file is missing', async () => {
        await fs.unlink(RECIPES_FILE);

        const res = await request(app)
            .put(`/update-recipe/${recipeId}`)
            .send(updatedRecipe);

        expect(res.status).toBe(404);
        expect(res.body.success).toBe(false);
        expect(res.body.message).toBe('No recipes found to update.');
    });

    // Test 13: Handle malformed JSON
    it('PUT should return 500 for malformed JSON', async () => {
        await fs.writeFile(RECIPES_FILE, 'invalid JSON', 'utf8');

        const res = await request(app)
            .put(`/update-recipe/${recipeId}`)
            .send(updatedRecipe);

        expect(res.status).toBe(500);
        expect(res.body.success).toBe(false);
        expect(res.body.message).toBe(
            'An error occurred while updating the recipe.'
        );
    });

    // Test 14: Handle invalid JSON structure
    it('PUT should return 500 when recipe data is not an array', async () => {
        await fs.writeFile(
            RECIPES_FILE,
            JSON.stringify({ name: 'Invalid data' }),
            'utf8'
        );

        const res = await request(app)
            .put(`/update-recipe/${recipeId}`)
            .send(updatedRecipe);

        expect(res.status).toBe(500);
        expect(res.body.success).toBe(false);
        expect(res.body.message).toBe(
            'An error occurred while updating the recipe.'
        );
    });
});