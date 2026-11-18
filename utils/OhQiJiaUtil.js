
const fs = require('fs').promises;
const path = require('path');

const RECIPES_FILE = path.join(__dirname, 'recipes.json');

// Get all recipes
const getRecipes = async (req, res) => {
    try {
        // Read recipes from JSON file
        const data = await fs.readFile(RECIPES_FILE, 'utf8');

        // Convert JSON data into JavaScript array
        const recipes = JSON.parse(data);

        // Return recipes
        return res.status(200).json({
            success: true,
            recipes: recipes
        });

    } catch (error) {
        console.error("Error retrieving recipes:", error);

        return res.status(500).json({
            success: false,
            message: "An error occurred while retrieving recipes."
        });
    }
};

// Delete an entire recipe
const deleteRecipe = async (req, res) => {
    try {
        // Get recipe ID from URL
        const recipeId = req.params.recipeId;

        // Validate recipe ID
        if (!recipeId) {
            return res.status(400).json({
                success: false,
                message: "Recipe ID is required."
            });
        }

        // Read recipes from JSON file
        const data = await fs.readFile(RECIPES_FILE, 'utf8');
        const recipes = JSON.parse(data);

        // Check that recipes data is an array
        if (!Array.isArray(recipes)) {
            return res.status(500).json({
                success: false,
                message: "Invalid recipes data."
            });
        }

        // Find recipe using its ID
        const recipeIndex = recipes.findIndex(
            recipe => recipe.id === recipeId
        );

        // Check whether recipe exists
        if (recipeIndex === -1) {
            return res.status(404).json({
                success: false,
                message: "Recipe not found."
            });
        }

        // Remove the entire recipe from the array
        const deletedRecipe = recipes.splice(recipeIndex, 1)[0];

        // Save updated recipes back to JSON file
        await fs.writeFile(
            RECIPES_FILE,
            JSON.stringify(recipes, null, 2),
            'utf8'
        );

        // Return successful response
        return res.status(200).json({
            success: true,
            message: "Recipe deleted successfully.",
            deletedRecipe: deletedRecipe,
            recipes: recipes
        });

    } catch (error) {
        console.error("Error deleting recipe:", error);

        return res.status(500).json({
            success: false,
            message: "An error occurred while deleting the recipe."
        });
    }
};

module.exports = {
    deleteRecipe,
    getRecipes
};
