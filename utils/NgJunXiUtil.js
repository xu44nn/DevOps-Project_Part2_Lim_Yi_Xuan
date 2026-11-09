const fs = require('fs').promises;
const path = require('path');
const crypto = require('crypto');

const RECIPES_FILE = path.join('utils', 'recipes.json');

async function createRecipe(req, res) {
    try {
        // Get recipe details from frontend
        const {
            name,
            description,
            category,
            ingredients,
            instructions,
            prepTime,
            cookTime,
            servings
        } = req.body;

        // Validate required text fields
        if (
            typeof name !== 'string' || !name.trim() ||
            typeof description !== 'string' || !description.trim() ||
            typeof category !== 'string' || !category.trim() ||
            typeof instructions !== 'string' || !instructions.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required recipe details.'
            });
        }

        // Validate preparation time and cooking time
        if (
            !Number.isInteger(prepTime) || prepTime < 0 ||
            !Number.isInteger(cookTime) || cookTime < 0
        ) {
            return res.status(400).json({
                success: false,
                message: 'Preparation time and cooking time must be non-negative whole numbers.'
            });
        }

        // Validate servings
        if (!Number.isInteger(servings) || servings < 1) {
            return res.status(400).json({
                success: false,
                message: 'Servings must be a whole number of at least 1.'
            });
        }

        // Validate ingredients array
        if (!Array.isArray(ingredients) || ingredients.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'At least one ingredient is required.'
            });
        }

        // Validate each ingredient
        for (const ingredient of ingredients) {
            if (
                !ingredient ||
                typeof ingredient.name !== 'string' ||
                !ingredient.name.trim() ||
                typeof ingredient.quantity !== 'number' ||
                !Number.isFinite(ingredient.quantity) ||
                ingredient.quantity <= 0 ||
                typeof ingredient.unit !== 'string' ||
                !ingredient.unit.trim()
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Please provide valid details for every ingredient.'
                });
            }
        }

        // Read existing recipes
        let recipes = [];

        try {
            const data = await fs.readFile(RECIPES_FILE, 'utf8');
            recipes = JSON.parse(data);

            if (!Array.isArray(recipes)) {
                throw new Error('Invalid recipes JSON format.');
            }
        } catch (error) {
            if (error.code === 'ENOENT') {
                recipes = [];
            } else {
                throw error;
            }
        }
        // Check for duplicate recipe names
        // Check for duplicate recipe names
        const duplicateRecipe = recipes.some(recipe =>
            typeof recipe.name === 'string' &&
            recipe.name.trim().toLowerCase() === name.trim().toLowerCase()
        );

        if (duplicateRecipe) {
            return res.status(409).json({
                success: false,
                message: 'A recipe with this name already exists.'
            });
        }

        // Create new recipe
        const newRecipe = {
            id: crypto.randomUUID(),
            name: name.trim(),
            description: description.trim(),
            category: category.trim(),
            ingredients: ingredients.map(ingredient => ({
                name: ingredient.name.trim(),
                quantity: ingredient.quantity,
                unit: ingredient.unit.trim()
            })),
            instructions: instructions.trim(),
            prepTime,
            cookTime,
            servings
        };

        // Add new recipe to existing recipes
        recipes.push(newRecipe);

        // Save updated recipes
        await fs.writeFile(
            RECIPES_FILE,
            JSON.stringify(recipes, null, 4),
            'utf8'
        );

        // Return success response
        return res.status(201).json({
            success: true,
            message: 'Recipe created successfully.',
            recipe: newRecipe
        });

    } catch (error) {
        console.error('Error creating recipe:', error);

        return res.status(500).json({
            success: false,
            message: 'An error occurred while creating the recipe.'
        });
    }
}

// Export function
module.exports = {
    createRecipe
};