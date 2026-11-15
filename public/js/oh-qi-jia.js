
// Delete Ingredient Feature
(function () {

    // Get HTML elements
    const recipeSelect = document.getElementById("deleteRecipe");
    const ingredientSelect = document.getElementById("deleteIngredient");
    const deleteButton = document.getElementById("deleteIngredientBtn");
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
            showMessage(
                error.message || "Unable to load recipes.",
                false
            );
        }
    }


    // Load ingredients when a recipe is selected
    recipeSelect.addEventListener("change", function () {

        const selectedRecipe = recipes.find(
            recipe => recipe.id === recipeSelect.value
        );

        // Clear ingredient options
        ingredientSelect.innerHTML =
            '<option value="">Select an ingredient</option>';

        deleteMessage.textContent = "";

        if (!selectedRecipe) {
            return;
        }

        // Display ingredients
        selectedRecipe.ingredients.forEach((ingredient, index) => {

            const option = document.createElement("option");

            option.value = index;

            option.textContent =
                `${ingredient.name} - ${ingredient.quantity} ${ingredient.unit}` +
                (ingredient.mandatory === true
                    ? " (Mandatory)"
                    : "");

            ingredientSelect.appendChild(option);
        });

    });


    // Delete selected ingredient
    deleteButton.addEventListener("click", async function () {

        const recipeId = recipeSelect.value;
        const ingredientIndex = ingredientSelect.value;

        // Validate recipe selection
        if (!recipeId) {
            showMessage("Please select a recipe.", false);
            return;
        }

        // Validate ingredient selection
        if (ingredientIndex === "") {
            showMessage("Please select an ingredient.", false);
            return;
        }

        // Get selected recipe and ingredient
        const selectedRecipe = recipes.find(
            recipe => recipe.id === recipeId
        );

        const selectedIngredient =
            selectedRecipe.ingredients[Number(ingredientIndex)];

        // Confirm deletion
        const confirmation = confirm(
            `Are you sure you want to delete ${selectedIngredient.name}?`
        );

        if (!confirmation) {
            return;
        }

        try {

            // Send DELETE request to backend
            const response = await fetch(
                `/recipes/${encodeURIComponent(recipeId)}/ingredients/${ingredientIndex}`,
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

            // Reset ingredient selection
            ingredientSelect.innerHTML =
                '<option value="">Select an ingredient</option>';

            // Keep the same recipe selected
            recipeSelect.value = recipeId;

            // Trigger recipe selection to reload ingredients
            recipeSelect.dispatchEvent(
                new Event("change")
            );

        } catch (error) {

            console.error("Delete Ingredient Error:", error);

            showMessage(
                error.message || "Unable to delete ingredient.",
                false
            );
        }

    });


    // Load recipes when page opens
    loadRecipes();

})();
