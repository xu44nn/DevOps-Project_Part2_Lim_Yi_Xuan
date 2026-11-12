
// Get the ingredient container and Add Ingredient button
const ingredientList = document.getElementById("ingredientList");
const addIngredientBtn = document.getElementById("addIngredientBtn");


// Set custom validation messages for required fields and minimum length
function setRequiredFieldMessage(field, requiredMessage, minLength = 0, minLengthMessage = "") {
    if (!field) return;

    const updateMessage = function () {
        const value = field.value.trim();

        if (value === "") {
            field.setCustomValidity(requiredMessage);
        } else if (minLength > 0 && value.length < minLength) {
            field.setCustomValidity(minLengthMessage);
        } else {
            field.setCustomValidity("");
        }
    };

    field.addEventListener("input", updateMessage);
    field.addEventListener("change", updateMessage);

    updateMessage();
}

// Custom messages for the existing ingredient row(s)
ingredientList.querySelectorAll(".ingredient-row").forEach(row => {
    setRequiredFieldMessage(
    row.querySelector(".ingredient-name"),
    "Please enter an ingredient name.",
    2,
    "Ingredient name must be at least 2 characters."
);

    setRequiredFieldMessage(
        row.querySelector(".ingredient-quantity"),
        "Please enter an ingredient quantity."
    );

    setRequiredFieldMessage(
        row.querySelector(".ingredient-unit"),
        "Please select an ingredient unit."
    );
});





// Add a new ingredient row
addIngredientBtn.addEventListener("click", function () {
    const newIngredientRow = document.createElement("div");
    newIngredientRow.classList.add("ingredient-row");

    newIngredientRow.innerHTML = `
        <div class="form-group">
            <label>Ingredient Name:</label>
            <input type="text" class="ingredient-name"
       placeholder="e.g. Rice" minlength="2" required>
        </div>

        <div class="form-group">
            <label>Quantity:</label>
            <input type="number" class="ingredient-quantity"
                   placeholder="e.g. 2" min="0.01"
                   step="any" required>
        </div>

        <div class="form-group">
            <label>Unit:</label>
            <select class="ingredient-unit" required>
                <option value="">Select unit</option>
                <option value="g">g</option>
                <option value="kg">kg</option>
                <option value="ml">ml</option>
                <option value="L">L</option>
                <option value="cups">cups</option>
                <option value="tbsp">tbsp</option>
                <option value="tsp">tsp</option>
                <option value="pieces">pieces</option>
            </select>
        </div>

        <button type="button" class="remove-ingredient">
            Remove
        </button>
    `;
    // Custom messages for ingredient fields
    setRequiredFieldMessage(
    newIngredientRow.querySelector(".ingredient-name"),
    "Please enter an ingredient name.",
    2,
    "Ingredient name must be at least 2 characters."
);

    setRequiredFieldMessage(
        newIngredientRow.querySelector(".ingredient-quantity"),
        "Please enter an ingredient quantity."
    );

    setRequiredFieldMessage(
        newIngredientRow.querySelector(".ingredient-unit"),
        "Please select an ingredient unit."
    );
    ingredientList.appendChild(newIngredientRow);
});


// Remove an ingredient row
ingredientList.addEventListener("click", function (event) {
    if (event.target.classList.contains("remove-ingredient")) {
        const ingredientRows = ingredientList.querySelectorAll(".ingredient-row");

        if (ingredientRows.length > 1) {
            event.target.closest(".ingredient-row").remove();
        } else {
            alert("At least one ingredient is required.");
        }
    }
});

// Get the Create Recipe form
const createRecipeForm = document.getElementById("createRecipeForm");

// Custom messages for required recipe fields
setRequiredFieldMessage(
    document.getElementById("name"),
    "Please enter a recipe name.",
    3,
    "Recipe name must be at least 3 characters."
);

setRequiredFieldMessage(
    document.getElementById("description"),
    "Please enter a recipe description.",
    10,
    "Description must be at least 10 characters."
);

setRequiredFieldMessage(
    document.getElementById("category"),
    "Please select a recipe category."
);

setRequiredFieldMessage(
    document.getElementById("instructions"),
    "Please enter the cooking instructions.",
    10,
    "Instructions must be at least 10 characters."
);

// Refresh validation messages after resetting the form
createRecipeForm.addEventListener("reset", function () {
    setTimeout(() => {
        createRecipeForm.querySelectorAll("input, textarea, select")
            .forEach(field => {
                field.dispatchEvent(new Event("input"));
            });
    }, 0);
});


// Handle form submission
createRecipeForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    // Get the main recipe details
    const recipeName = document.getElementById("name").value.trim();
    const description = document.getElementById("description").value.trim();
    const category = document.getElementById("category").value;
    const instructions = document.getElementById("instructions").value.trim();

    const prepTime = Number(document.getElementById("prepTime").value);
    const cookTime = Number(document.getElementById("cookTime").value);
    const servings = Number(document.getElementById("servings").value);

    // Validate required text fields
    if (!recipeName || !description || !category || !instructions) {
        alert("Please fill in all required recipe details.");
        return;
    }

    // Validate preparation and cooking time
    if (
        prepTime < 0 || cookTime < 0 ||
        !Number.isInteger(prepTime) ||
        !Number.isInteger(cookTime)
    ) {
        alert("Preparation and cooking times must be valid non-negative whole numbers.");
        return;
    }

    // Validate servings
    if (!Number.isInteger(servings) || servings < 1) {
        alert("Servings must be a whole number of at least 1.");
        return;
    }

    // Get all ingredient rows
    const ingredientRows = ingredientList.querySelectorAll(".ingredient-row");

    // Check that at least one ingredient exists
    if (ingredientRows.length === 0) {
        alert("At least one ingredient is required.");
        return;
    }

    // Validate each ingredient
    for (const row of ingredientRows) {
        const name = row.querySelector(".ingredient-name").value.trim();
        const quantity = Number(row.querySelector(".ingredient-quantity").value);
        const unit = row.querySelector(".ingredient-unit").value;

        if (
            name === "" ||
            quantity <= 0 ||
            !Number.isFinite(quantity) ||
            unit === ""
        ) {
            alert("Please enter valid details for all ingredients.");
            return;
        }
    }

    // Collect all ingredient details
    const ingredients = [];

    for (const row of ingredientRows) {
        ingredients.push({
            name: row.querySelector(".ingredient-name").value.trim(),
            quantity: Number(row.querySelector(".ingredient-quantity").value),
            unit: row.querySelector(".ingredient-unit").value
        });
    }

    // Prepare recipe data
    const recipeData = {
        name: recipeName,
        description: description,
        category: category,
        ingredients: ingredients,
        instructions: instructions,
        prepTime: prepTime,
        cookTime: cookTime,
        servings: servings
    };

    // Send recipe data to the backend
    try {
        const response = await fetch("/create-recipe", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(recipeData)
        });

        const result = await response.json();

        if (response.ok) {
            alert(result.message);
            createRecipeForm.reset();
        } else {
            alert(result.message);
        }

    } catch (error) {
        console.error("Error:", error);
        alert("Unable to connect to the server.");
    }
});
