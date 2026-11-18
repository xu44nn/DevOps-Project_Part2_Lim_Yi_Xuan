
// Delete Recipe Feature
(function () {

    // Get HTML elements
    const recipeSelect = document.getElementById("deleteRecipe");
    const deleteButton = document.getElementById("deleteRecipeBtn");
    const deleteMessage = document.getElementById("deleteMessage");

    // Store recipes retrieved from backend
    let recipes = [];

    // Display messages to user
    function showMessage(message, isSuccess) {
        deleteMessage.textContent = message;

        deleteMessage.style.color = isSuccess
            ? "green"
            : "red";
    }

    // Load recipes from backend
    async function loadRecipes() {
        try {
            const response = await fetch("/recipes");
            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message);
            }

            recipes = result.recipes;

            // Clear existing options
            recipeSelect.innerHTML =
                '<option value="">Select a recipe</option>';

            // Display available recipes
            recipes.forEach(recipe => {
                const option = document.createElement("option");

                option.value = recipe.id;
                option.textContent = recipe.name;

                recipeSelect.appendChild(option);
            });

        } catch (error) {
            console.error("Load Recipes Error:", error);

            showMessage(
                error.message || "Unable to load recipes.",
                false
            );
        }
    }

    // Delete selected recipe
    deleteButton.addEventListener("click", async function () {

        const recipeId = recipeSelect.value;

        // Validate recipe selection
        if (!recipeId) {
            showMessage("Please select a recipe.", false);
            return;
        }

        // Get selected recipe
        const selectedRecipe = recipes.find(
            recipe => String(recipe.id) === recipeId
        );

        if (!selectedRecipe) {
            showMessage("Recipe not found.", false);
            return;
        }

        // Confirm deletion
        const confirmation = confirm(
            `Are you sure you want to delete ${selectedRecipe.name}?`
        );

        if (!confirmation) {
            return;
        }

        try {

            // Send DELETE request to backend
            const response = await fetch(
                `/recipes/${encodeURIComponent(recipeId)}`,
                {
                    method: "DELETE"
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message);
            }

            // Display success message
            showMessage(result.message, true);

            // Reload recipes to reflect updated data
            await loadRecipes();

        } catch (error) {

            console.error("Delete Recipe Error:", error);

            showMessage(
                error.message || "Unable to delete recipe.",
                false
            );
        }

    });

    // Load recipes when page opens
    loadRecipes();

})();
