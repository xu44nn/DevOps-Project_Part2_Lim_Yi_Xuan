const fs = require('fs').promises; //Allows Node.js to read and write files
const path = require('path');  //Helps specify the location of the JSON file

const RECIPES_FILE = path.join('utils', 'recipes.json');  //Points to our team's shared recipes.json

//Function that will handle updating a recipe
async function updateRecipe(req, res) { 
    try {
        
        const { id } = req.params; //Get the recipe ID from the request parameters
        const {
            name,
            description,
            category,
            ingredients,
            instructions,
            prepTime,
            cookTime,
            servings
        } = req.body; //Get the updated recipe details from the frontend

        let recipes = []; //Initialize an empty array to hold the recipes

        try {
            const data = await fs.readFile(RECIPES_FILE, 'utf8');  //reads the recipes stored in utils/recipes.json
            recipes = JSON.parse(data);  //converts the JSON text into a JavaScript array

            if (!Array.isArray(recipes)) {  //checks that the JSON contains an array
                throw new Error('Invalid recipes JSON format.'); //Throw an error if the JSON data is not an array
            }

        } catch (error) {
            if (error.code === 'ENOENT') {  //means the file doesn't exist, so it return a 404 response
                return res.status(404).json({
                    success: false,
                    message: 'No recipes found to update.'
                });
            } else {
                throw error; //Re-throw the error if it's not a file not found error
            }
        }

        const recipeIndex = recipes.findIndex(recipe => recipe.id === id); //Find the index of the recipe to update

        if (recipeIndex === -1) { //If the recipe is not found, return a 404 response
            return res.status(404).json({
                success: false,
                message: 'Recipe not found.'
            });
        }

        if (
            typeof name !== 'string' || name.trim() === '' ||
            typeof description !== 'string' || description.trim() === '' ||
            typeof category !== 'string' || category.trim() === '' ||
            typeof instructions !== 'string' || instructions.trim() === '' 
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required recipe details.'
            });
        }

        if (
            !Number.isInteger(prepTime) || prepTime < 0 ||
            !Number.isInteger(cookTime) || cookTime < 0 
        ) {
            return res.status(400).json({
                success: false,
                message: 'Preparation time and cooking time must be non-negative whole numbers.'
            });
        }

        if (!Number.isInteger(servings) || servings < 1) {
            return res.status(400).json({
                success: false,
                message: 'Servings must be a whole number of at least 1.'
            });
        }

        if (!Array.isArray(ingredients) || ingredients.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'At least one ingredient is required.'
            });
        }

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
                    message: 'Please provide valid details for all ingredients.'
                });
            }
        }

        const duplicateRecipe = recipes.some((recipe, index) =>
            index !== recipeIndex &&
            typeof recipe.name === 'string' &&
            recipe.name.trim().toLowerCase() === name.trim().toLowerCase()
        );

        if (duplicateRecipe) {
            return res.status(409).json({
                success: false,
                message: 'A recipe with the same name already exists.'
            });
        }

        recipes[recipeIndex] = {
            ...recipes[recipeIndex], //Keep the existing recipe details
            name: name.trim(), //Update the name with trimmed whitespace
            description: description.trim(), //Update the description with trimmed whitespace
            category: category.trim(), //Update the category with trimmed whitespace
            ingredients: ingredients.map(ingredient => ({ 
                name: ingredient.name.trim(), //Trim whitespace from the ingredient name
                quantity: ingredient.quantity, //Keep the quantity as is
                unit: ingredient.unit.trim() //Trim whitespace from the ingredient unit
            })), //Update the ingredients array
            instructions: instructions.trim(), //Update the instructions with trimmed whitespace
            prepTime, //Keep the preparation time as is
            cookTime, //Keep the cooking time as is
            servings //Keep the servings as is
        };

        await fs.writeFile(
            RECIPES_FILE,
            JSON.stringify(recipes, null, 4), //Convert the updated recipes array back to JSON format with indentation
            'utf8' //Specify the encoding as UTF-8
        );

        return res.status(200).json({
            success: true,
            message: 'Recipe updated successfully.',
            recipe: recipes[recipeIndex] //Return the updated recipe details in the response
        });

    } catch (error) {
        console.error('Error updating recipe:', error);

        return res.status(500).json({ 
            success: false, 
            message: 'An error occurred while updating the recipe.' 
        });
    }
} 

module.exports = { updateRecipe };