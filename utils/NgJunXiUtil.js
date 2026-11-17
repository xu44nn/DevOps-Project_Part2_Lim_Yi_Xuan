
const fs = require('fs').promises;
const path = require('path');
const { Recipe } = require('../models/Recipe');
const TEMPLATE_FILE = path.join('utils', 'recipes.template.json');

const RECIPES_FILE = path.join('utils', 'recipes.json');

async function createRecipe(req, res) {
    try {
        // Validate request body
        if (
            !req.body ||
            typeof req.body !== 'object' ||
            Array.isArray(req.body)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please provide valid recipe details.'
            });
        }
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

        // Validate minimum text lengths
        if (name.trim().length < 3) {
            return res.status(400).json({
                success: false,
                message: 'Recipe name must be at least 3 characters.'
            });
        }
        // Validate recipe name characters
        const recipeName = name.trim();

        const allowedCharacters = /^[A-Za-z0-9\s&'().,%\/-]+$/;
        const containsLetter = /[A-Za-z]/.test(recipeName);

        if (!containsLetter || !allowedCharacters.test(recipeName)) {
            return res.status(400).json({
                success: false,
                message: 'Recipe name must contain letters and only use valid characters.'
            });
        }


        if (description.trim().length < 10) {
            return res.status(400).json({
                success: false,
                message: 'Description must be at least 10 characters.'
            });
        }

        if (instructions.trim().length < 10) {
            return res.status(400).json({
                success: false,
                message: 'Instructions must be at least 10 characters.'
            });
        }

        // Validate category
        const allowedCategories = [
            'Breakfast',
            'Lunch',
            'Dinner',
            'Dessert',
            'Snacks'
        ];

        if (!allowedCategories.includes(category.trim())) {
            return res.status(400).json({
                success: false,
                message: 'Please select a valid recipe category.'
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

        // Allowed ingredient units
        const allowedUnits = [
            'g', 'kg', 'ml', 'L',
            'cups', 'tbsp', 'tsp', 'pieces'
        ];


        // Store ingredient names to check for duplicates
        const ingredientNames = new Set();

        // Validate each ingredient
        for (const ingredient of ingredients) {

            // Check ingredient name
            if (
                !ingredient ||
                typeof ingredient.name !== 'string' ||
                !ingredient.name.trim()
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Please enter an ingredient name.'
                });
            }

            // Validate minimum ingredient name length
            if (ingredient.name.trim().length < 3) {
                return res.status(400).json({
                    success: false,
                    message: 'Ingredient name must be at least 3 characters.'
                });
            }

            // Validate ingredient name characters
            const ingredientName = ingredient.name.trim();

            const allowedCharacters = /^[A-Za-z0-9\s&'().,%\/-]+$/;
            const containsLetter = /[A-Za-z]/.test(ingredientName);

            if (!containsLetter || !allowedCharacters.test(ingredientName)) {
                return res.status(400).json({
                    success: false,
                    message: 'Ingredient name must contain letters and only use valid characters.'
                });
            }


            // Check for duplicate ingredient names
            const normalizedName = ingredientName.toLowerCase();

            if (ingredientNames.has(normalizedName)) {
                return res.status(400).json({
                    success: false,
                    message: 'Duplicate ingredients are not allowed.'
                });
            }

            ingredientNames.add(normalizedName);

            // Validate ingredient quantity
            if (
                typeof ingredient.quantity !== 'number' ||
                !Number.isFinite(ingredient.quantity) ||
                ingredient.quantity < 0.01
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Ingredient quantity must be at least 0.01.'
                });
            }

            // Validate ingredient unit
            if (
                typeof ingredient.unit !== 'string' ||
                !allowedUnits.includes(ingredient.unit.trim())
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Please select a valid ingredient unit.'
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
                const templateData = awthcvait fs.readFile(TEMPLATE_FILE, 'utf8');
                recipes = JSON.parse(templateData);
            } else {
                throw error;
            } 
        }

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
        const newRecipe = new Recipe(
            name.trim(),
            description.trim(),
            category.trim(),
            ingredients.map(ingredient => ({
                name: ingredient.name.trim(),
                quantity: ingredient.quantity,
                unit: ingredient.unit.trim()
            })),
            instructions.trim(),
            prepTime,
            cookTime,
            servings
        );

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
