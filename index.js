// Import Express
const express = require("express");

// Create Express application
const app = express();


// Import Create Recipe function
const { createRecipe } = require('./utils/NgJunXiUtil');

// Import Update Recipe function
const { updateRecipe } = require('./utils/LimYiXuanUtil');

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

// Update Recipe route
app.put('/update-recipe/:id', updateRecipe);

const recipeFs = require("fs").promises;
const recipePath = require("path");

// Get all available recipes
app.get("/api/recipes", async (req, res) => {
    try {
        // Locate the recipes.json file
        const filePath = recipePath.join(
            __dirname,
            "utils",
            "recipes.json"
        );

        // Read the saved recipes
        const data = await recipeFs.readFile(filePath, "utf8");

        // Convert JSON text into a JavaScript array
        const recipes = JSON.parse(data);

        // Ensure the data is an array
        if (!Array.isArray(recipes)) {
            return res.status(500).json({
                message: "Invalid recipe data."
            });
        }

        // Return all available recipes
        return res.status(200).json(recipes);

    } catch (error) {
        // No recipe file exists yet
        if (error.code === "ENOENT") {
            return res.status(200).json([]);
        }

        console.error("Error retrieving recipes:", error);

        return res.status(500).json({
            message: "Unable to retrieve recipes."
        });
    }
});


// Start the server
const server = app.listen(PORT, function () {
    console.log(`Server running at http://localhost:${PORT}`);
});

// Export app and server for API testing
module.exports = { app, server };