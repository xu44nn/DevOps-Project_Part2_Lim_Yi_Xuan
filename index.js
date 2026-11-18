// Import Express
const express = require("express");

// Create Express application
const app = express();

// Import Create Recipe function
const { createRecipe } = require('./utils/NgJunXiUtil');

// import delete ingredient fucntion
const {
    getRecipes,
    deleteRecipe
} = require('./utils/OhQiJiaUtil');

// Set the port number
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

// Create Recipe route
app.post('/create-recipe', createRecipe);
app.delete('/recipes/:recipeId', deleteRecipe);
app.get('/recipes', getRecipes);

// Start the server
app.listen(PORT, function () {
    console.log(`Server running at http://localhost:${PORT}`);
});