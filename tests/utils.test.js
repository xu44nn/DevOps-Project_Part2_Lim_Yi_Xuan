// Import required modules and utilities
const fs = require('fs').promises;
const path = require('path');
const { updateRecipe } = require('../utils/LimYiXuanUtil');

// Mock the file system
jest.mock('fs', () => ({
    promises: {
        readFile: jest.fn(),
        writeFile: jest.fn(),
    }
}));

describe('Unit Tests for Utils', () => {

    let req;
    let res;
    let mockRecipes;

    // Reset mocks and prepare test data before each test
    beforeEach(() => {
        jest.resetAllMocks();

        mockRecipes = [
            {
                id: '1',
                name: 'Egg Fried Rice',
                description: 'Simple fried rice',
                category: 'Main Course',
                ingredients: [
                    { name: 'Rice', quantity: 2, unit: 'cups' }
                ],
                instructions: 'Fry the rice.',
                prepTime: 10,
                cookTime: 15,
                servings: 2
            },
            {
                id: '2',
                name: 'Tomato Pasta',
                description: 'Pasta with tomato sauce',
                category: 'Main Course',
                ingredients: [
                    { name: 'Pasta', quantity: 200, unit: 'g' }
                ],
                instructions: 'Cook the pasta.',
                prepTime: 10,
                cookTime: 20,
                servings: 2
            }
        ];

        fs.readFile.mockResolvedValue(JSON.stringify(mockRecipes));
        fs.writeFile.mockResolvedValue();

        req = {
            params: { id: '1' },
            body: {
                name: 'Chicken Fried Rice',
                description: 'Fried rice with chicken',
                category: 'Main Course',
                ingredients: [
                    { name: 'Rice', quantity: 2, unit: 'cups' },
                    { name: 'Chicken', quantity: 200, unit: 'g' }
                ],
                instructions: 'Cook the chicken and fry the rice.',
                prepTime: 15,
                cookTime: 20,
                servings: 3
            }
        };

        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        // Suppress expected error messages during testing
        jest.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    // Test Case 1: Successful recipe update
    it('updateRecipe should update a recipe successfully', async () => {

        await updateRecipe(req, res);

        expect(res.status).toHaveBeenCalledWith(200);

        const response = res.json.mock.calls[0][0];

        expect(response.success).toBe(true);
        expect(response.message).toEqual('Recipe updated successfully.');
        expect(response.recipe).toEqual({
            id: '1',
            ...req.body
        });

        const expectedRecipes = [
            { id: '1', ...req.body },
            mockRecipes[1]
        ];

        expect(fs.writeFile).toHaveBeenCalledWith(
            path.join('utils', 'recipes.json'),
            JSON.stringify(expectedRecipes, null, 4),
            'utf8'
        );
    });

    // Test Case 2: Trim whitespace
    it('updateRecipe should trim whitespace from recipe details', async () => {

        req.body.name = '  Chicken Fried Rice  ';
        req.body.description = '  Fried rice with chicken  ';
        req.body.category = '  Main Course  ';
        req.body.instructions = '  Fry the rice.  ';
        req.body.ingredients = [
            { name: '  Rice  ', quantity: 2, unit: '  cups  ' }
        ];

        await updateRecipe(req, res);

        expect(res.status).toHaveBeenCalledWith(200);

        const response = res.json.mock.calls[0][0];

        expect(response.recipe.name).toEqual('Chicken Fried Rice');
        expect(response.recipe.description).toEqual('Fried rice with chicken');
        expect(response.recipe.category).toEqual('Main Course');
        expect(response.recipe.instructions).toEqual('Fry the rice.');
        expect(response.recipe.ingredients[0].name).toEqual('Rice');
        expect(response.recipe.ingredients[0].unit).toEqual('cups');
    });

    // Test Case 3: Recipe file does not exist
    it('updateRecipe should return 404 when recipe file does not exist', async () => {

        const error = new Error('File not found');
        error.code = 'ENOENT';

        fs.readFile.mockRejectedValue(error);

        await updateRecipe(req, res);

        expect(res.status).toHaveBeenCalledWith(404);

        const response = res.json.mock.calls[0][0];

        expect(response.success).toBe(false);
        expect(response.message).toEqual('No recipes found to update.');
        expect(fs.writeFile).not.toHaveBeenCalled();
    });

    // Test Case 4: Recipe ID not found
    it('updateRecipe should return 404 when recipe ID is not found', async () => {

        req.params.id = '999';

        await updateRecipe(req, res);

        expect(res.status).toHaveBeenCalledWith(404);

        const response = res.json.mock.calls[0][0];

        expect(response.success).toBe(false);
        expect(response.message).toEqual('Recipe not found.');
        expect(fs.writeFile).not.toHaveBeenCalled();
    });

    // Test Case 5: Invalid required recipe details
    it.each([
        ['name', ''],
        ['name', 123],
        ['description', ''],
        ['description', 123],
        ['category', ''],
        ['category', 123],
        ['instructions', ''],
        ['instructions', 123]
    ])('updateRecipe should return 400 for invalid %s (%p)', async (field, value) => {

        req.body[field] = value;

        await updateRecipe(req, res);

        expect(res.status).toHaveBeenCalledWith(400);

        const response = res.json.mock.calls[0][0];

        expect(response.success).toBe(false);
        expect(response.message).toEqual(
            'Please provide all required recipe details.'
        );
        expect(fs.writeFile).not.toHaveBeenCalled();
    });

    // Test Case 6: Invalid preparation and cooking times
    it.each([
        ['prepTime', -1],
        ['prepTime', 1.5],
        ['prepTime', '10'],
        ['cookTime', -1],
        ['cookTime', 1.5],
        ['cookTime', '20']
    ])('updateRecipe should return 400 for invalid %s (%p)', async (field, value) => {

        req.body[field] = value;

        await updateRecipe(req, res);

        expect(res.status).toHaveBeenCalledWith(400);

        const response = res.json.mock.calls[0][0];

        expect(response.success).toBe(false);
        expect(response.message).toEqual(
            'Preparation time and cooking time must be non-negative whole numbers.'
        );
        expect(fs.writeFile).not.toHaveBeenCalled();
    });

    // Test Case 7: Invalid servings
    it.each([
        0,
        -1,
        1.5,
        '2'
    ])('updateRecipe should return 400 for invalid servings (%p)', async (value) => {

        req.body.servings = value;

        await updateRecipe(req, res);

        expect(res.status).toHaveBeenCalledWith(400);

        const response = res.json.mock.calls[0][0];

        expect(response.success).toBe(false);
        expect(response.message).toEqual(
            'Servings must be a whole number of at least 1.'
        );
        expect(fs.writeFile).not.toHaveBeenCalled();
    });

    // Test Case 8: Missing or empty ingredients
    it.each([
        [undefined],
        [null],
        ['Rice'],
        [[]]
    ])('updateRecipe should return 400 for missing or empty ingredients (%p)', async (value) => {

        req.body.ingredients = value;

        await updateRecipe(req, res);

        expect(res.status).toHaveBeenCalledWith(400);

        const response = res.json.mock.calls[0][0];

        expect(response.success).toBe(false);
        expect(response.message).toEqual(
            'At least one ingredient is required.'
        );
        expect(fs.writeFile).not.toHaveBeenCalled();
    });

    // Test Case 9: Invalid ingredient details
    it.each([
        [null],
        [{ name: 123, quantity: 2, unit: 'cups' }],
        [{ name: '', quantity: 2, unit: 'cups' }],
        [{ name: 'Rice', quantity: '2', unit: 'cups' }],
        [{ name: 'Rice', quantity: NaN, unit: 'cups' }],
        [{ name: 'Rice', quantity: Infinity, unit: 'cups' }],
        [{ name: 'Rice', quantity: 0, unit: 'cups' }],
        [{ name: 'Rice', quantity: -1, unit: 'cups' }],
        [{ name: 'Rice', quantity: 2, unit: 123 }],
        [{ name: 'Rice', quantity: 2, unit: '' }]
    ])('updateRecipe should return 400 for invalid ingredient (%p)', async (ingredient) => {

        req.body.ingredients = [ingredient];

        await updateRecipe(req, res);

        expect(res.status).toHaveBeenCalledWith(400);

        const response = res.json.mock.calls[0][0];

        expect(response.success).toBe(false);
        expect(response.message).toEqual(
            'Please provide valid details for all ingredients.'
        );
        expect(fs.writeFile).not.toHaveBeenCalled();
    });

    // Test Case 10: Duplicate recipe name
    it('updateRecipe should return 409 for a duplicate recipe name', async () => {

        req.body.name = '  TOMATO PASTA  ';

        await updateRecipe(req, res);

        expect(res.status).toHaveBeenCalledWith(409);

        const response = res.json.mock.calls[0][0];

        expect(response.success).toBe(false);
        expect(response.message).toEqual(
            'A recipe with the same name already exists.'
        );
        expect(fs.writeFile).not.toHaveBeenCalled();
    });

    // Test Case 11: Keeping the original recipe name
    it('updateRecipe should allow keeping the original recipe name', async () => {

        req.body.name = 'Egg Fried Rice';

        await updateRecipe(req, res);

        expect(res.status).toHaveBeenCalledWith(200);

        const response = res.json.mock.calls[0][0];

        expect(response.success).toBe(true);
        expect(response.recipe.name).toEqual('Egg Fried Rice');
    });

    // Test Case 12: Invalid JSON array format
    it('updateRecipe should return 500 when JSON is not an array', async () => {

        fs.readFile.mockResolvedValue(
            JSON.stringify({ name: 'Egg Fried Rice' })
        );

        await updateRecipe(req, res);

        expect(res.status).toHaveBeenCalledWith(500);

        const response = res.json.mock.calls[0][0];

        expect(response.success).toBe(false);
        expect(response.message).toEqual(
            'An error occurred while updating the recipe.'
        );
        expect(fs.writeFile).not.toHaveBeenCalled();
    });

    // Test Case 13: Malformed JSON
    it('updateRecipe should return 500 for malformed JSON', async () => {

        fs.readFile.mockResolvedValue('Invalid JSON');

        await updateRecipe(req, res);

        expect(res.status).toHaveBeenCalledWith(500);

        const response = res.json.mock.calls[0][0];

        expect(response.success).toBe(false);
        expect(response.message).toEqual(
            'An error occurred while updating the recipe.'
        );
        expect(fs.writeFile).not.toHaveBeenCalled();
    });

    // Test Case 14: File reading error
    it('updateRecipe should return 500 when reading the file fails', async () => {

        fs.readFile.mockRejectedValue(
            new Error('File reading error')
        );

        await updateRecipe(req, res);

        expect(res.status).toHaveBeenCalledWith(500);

        const response = res.json.mock.calls[0][0];

        expect(response.success).toBe(false);
        expect(response.message).toEqual(
            'An error occurred while updating the recipe.'
        );
        expect(fs.writeFile).not.toHaveBeenCalled();
    });

    // Test Case 15: File writing error
    it('updateRecipe should return 500 when writing the file fails', async () => {

        fs.writeFile.mockRejectedValue(
            new Error('File writing error')
        );

        await updateRecipe(req, res);

        expect(res.status).toHaveBeenCalledWith(500);

        const response = res.json.mock.calls[0][0];

        expect(response.success).toBe(false);
        expect(response.message).toEqual(
            'An error occurred while updating the recipe.'
        );
    });

    // Test Case 16: Valid boundary values
    it('updateRecipe should accept valid boundary values', async () => {

        req.body.prepTime = 0;
        req.body.cookTime = 0;
        req.body.servings = 1;
        req.body.ingredients = [
            { name: 'Salt', quantity: 0.5, unit: 'tsp' }
        ];

        await updateRecipe(req, res);

        expect(res.status).toHaveBeenCalledWith(200);

        const response = res.json.mock.calls[0][0];

        expect(response.success).toBe(true);
        expect(response.recipe.prepTime).toBe(0);
        expect(response.recipe.cookTime).toBe(0);
        expect(response.recipe.servings).toBe(1);
        expect(response.recipe.ingredients[0].quantity).toBe(0.5);
    });

    // Test Case 17: Existing recipe with a non-string name
    it('updateRecipe should ignore non-string names during duplicate checking', async () => {

        mockRecipes[1].name = null;

        fs.readFile.mockResolvedValue(JSON.stringify(mockRecipes));

        await updateRecipe(req, res);

        expect(res.status).toHaveBeenCalledWith(200);

        const response = res.json.mock.calls[0][0];

        expect(response.success).toBe(true);
    });
});