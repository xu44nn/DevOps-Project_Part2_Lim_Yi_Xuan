// Import Express
const express = require("express");

// Create Express application
const app = express();

// Import Create Recipe function
const { createRecipe } = require('./utils/NgJunXiUtil');

// import delete ingredient fucntion
const {
    getRecipes,
    deleteIngredient
} = require('./utils/OhQiJiaUtil');

// Set the port number
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

// Create Recipe route
app.post('/create-recipe', createRecipe);
app.get('/recipes', getRecipes);
app.delete('/recipes/:recipeId/ingredients/:ingredientIndex', deleteIngredient);

// Start the server
app.listen(PORT, function () {
    console.log(`Server running at http://localhost:${PORT}`);
});