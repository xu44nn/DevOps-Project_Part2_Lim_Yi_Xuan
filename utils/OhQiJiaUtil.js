
const fs = require('fs').promises;
const path = require('path');

// Path to the JSON database
const RECIPES_FILE = path.join(__dirname, 'recipes.json');

// Get all recipes from JSON database
async function getRecipes(req, res) {
    try {
        const data = await fs.readFile(RECIPES_FILE, 'utf8');
        const recipes = JSON.parse(data);

        if (!Array.isArray(recipes)) {
            return res.status(500).json({
                success: false,
                message: 'Invalid recipe database format.'
            });
        }

        return res.status(200).json({
            success: true,
            recipes: recipes
        });

    } catch (error) {
        console.error('Error retrieving recipes:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve recipes.'
        });
    }
}


// Delete an ingredient from a recipe
async function deleteIngredient(req, res) {
    try {
        // Get recipe ID and ingredient index from request
        const { recipeId, ingredientIndex } = req.params;

        // Validate recipe ID
        if (
            typeof recipeId !== 'string' ||
            recipeId.trim() === ''
        ) {
            return res.status(400).json({
                success: false,
                message: 'A valid recipe ID is required.'
            });
        }

        // Validate ingredient index
        const index = Number(ingredientIndex);

        if (
            !Number.isInteger(index) ||
            index < 0 ||
            String(index) !== ingredientIndex
        ) {
            return res.status(400).json({
                success: false,
                message: 'A valid ingredient index is required.'
            });
        }

        // Read recipes from JSON database
        const data = await fs.readFile(RECIPES_FILE, 'utf8');
        const recipes = JSON.parse(data);

        if (!Array.isArray(recipes)) {
            throw new Error('Invalid recipe database format.');
        }

        // Find the requested recipe
        const recipe = recipes.find(
            item => item.id === recipeId
        );

        // Check whether recipe exists
        if (!recipe) {
            return res.status(404).json({
                success: false,
                message: 'Recipe not found.'
            });
        }

        // Check whether recipe has an ingredients array
        if (!Array.isArray(recipe.ingredients)) {
            return res.status(500).json({
                success: false,
                message: 'Invalid ingredients data for this recipe.'
            });
        }

        // Check whether ingredient exists
        if (index >= recipe.ingredients.length) {
            return res.status(404).json({
                success: false,
                message: 'Ingredient not found in this recipe.'
            });
        }

        // Get the selected ingredient
        const ingredient = recipe.ingredients[index];

        // Prevent deletion of mandatory ingredients
        if (ingredient.mandatory === true) {
            return res.status(403).json({
                success: false,
                message: 'This ingredient is mandatory and cannot be deleted.'
            });
        }

        // Remove the ingredient
        const deletedIngredient = recipe.ingredients.splice(index, 1)[0];

        // Save updated recipes into JSON database
        await fs.writeFile(
            RECIPES_FILE,
            JSON.stringify(recipes, null, 4),
            'utf8'
        );

        // Return successful response
        return res.status(200).json({
            success: true,
            message: `${deletedIngredient.name} was deleted successfully.`,
            deletedIngredient: deletedIngredient,
            updatedRecipe: recipe
        });

    } catch (error) {
        console.error('Error deleting ingredient:', error);

        return res.status(500).json({
            success: false,
            message: 'An error occurred while deleting the ingredient.'
        });
    }
}


// Export functions
module.exports = {
    getRecipes,
    deleteIngredient
};
