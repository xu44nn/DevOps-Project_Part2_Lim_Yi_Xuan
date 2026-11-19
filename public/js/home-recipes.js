const recipeGrid = document.getElementById("recipeGrid");
const recipeListMessage = document.getElementById("recipeListMessage");

let allRecipes = [];

// Retrieve recipes from the backend
async function loadRecipes() {
    recipeListMessage.textContent = "Loading recipes...";

    try {
        const response = await fetch("/api/recipes");

        if (!response.ok) {
            throw new Error("Unable to load recipes.");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
            throw new Error("Invalid recipe data.");
        }

        allRecipes = data;
        renderRecipes();

    } catch (error) {
        console.error("Error loading recipes:", error);
        recipeGrid.replaceChildren();
        recipeListMessage.textContent =
            "Unable to load recipes. Please try again.";
    }
}

// Display recipes on the homepage
function renderRecipes() {
    recipeGrid.replaceChildren();

    if (allRecipes.length === 0) {
        recipeListMessage.textContent =
            "No recipes available. Create your first recipe!";
        return;
    }

    recipeListMessage.textContent = "";

    allRecipes.forEach(recipe => {
        const card = document.createElement("article");
        card.className = "recipe-card";

        const title = document.createElement("h3");
        title.textContent = recipe.name || "Unnamed Recipe";

        const category = document.createElement("p");
        category.textContent = `Category: ${recipe.category || "N/A"}`;

        const description = document.createElement("p");
        description.textContent = recipe.description || "";

        const totalTime =
            Number(recipe.prepTime || 0) +
            Number(recipe.cookTime || 0);

        const time = document.createElement("p");
        time.textContent = `Total Time: ${totalTime} minutes`;

        const servings = document.createElement("p");
        servings.textContent = `Servings: ${recipe.servings ?? "N/A"}`;

        // Expand to view full recipe details
        const details = document.createElement("details");

        const summary = document.createElement("summary");
        summary.textContent = "View Recipe Details";

        const ingredientHeading = document.createElement("h4");
        ingredientHeading.textContent = "Ingredients";

        const ingredientList = document.createElement("ul");

        const ingredients = Array.isArray(recipe.ingredients)
            ? recipe.ingredients
            : [];

        ingredients.forEach(ingredient => {
            const item = document.createElement("li");
            item.textContent =
                `${ingredient.quantity} ${ingredient.unit} ${ingredient.name}`;

            ingredientList.appendChild(item);
        });

        const instructionHeading = document.createElement("h4");
        instructionHeading.textContent = "Instructions";

        const instructions = document.createElement("p");
        instructions.textContent = recipe.instructions || "";

        details.append(
            summary,
            ingredientHeading,
            ingredientList,
            instructionHeading,
            instructions
        );

        // Buttons for teammate integration
        const actions = document.createElement("div");
        actions.className = "recipe-actions";

        const updateButton = document.createElement("button");
        updateButton.type = "button";
        updateButton.textContent = "Update";
        updateButton.disabled = true;
        updateButton.title = "Awaiting Update Recipe integration";

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-recipe-btn";
        deleteButton.disabled = false;

        deleteButton.addEventListener("click", async () => {
            const confirmed = confirm(
                `Are you sure you want to delete ${recipe.name}?`
            );

            if (!confirmed) {
                return;
            }

            try {
                deleteButton.disabled = true;
                const response = await fetch(
                    `/recipes/${encodeURIComponent(recipe.id)}`,
                    {
                        method: "DELETE"
                    }
                );


                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "Unable to delete recipe."
                    );
                }
                await loadRecipes();
                if (allRecipes.length > 0) {
                    recipeListMessage.textContent =
                        data.message || "Recipe deleted Successfully";
                }
            } catch (error) {
                console.error("Error deleting recipe:", error);
                recipeListMessage.textContent = error.message;
                deleteButton.disabled = false;
            }
        });


        actions.append(updateButton, deleteButton);

        card.append(
            title,
            category,
            description,
            time,
            servings,
            details,
            actions
        );

        recipeGrid.appendChild(card);
    });
}

// Reload recipes after a successful creation
window.addEventListener("recipe-created", loadRecipes);

// Load saved recipes when the homepage opens
loadRecipes();
