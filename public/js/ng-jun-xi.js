
// Get the ingredient container and Add Ingredient button
const ingredientList = document.getElementById("ingredientList");
const addIngredientBtn = document.getElementById("addIngredientBtn");

// Get the Create Recipe form
const createRecipeForm = document.getElementById("createRecipeForm");

// Get the message element
const messageElement = document.getElementById("message");

// Display validation errors beside the relevant field
function showFieldError(field, message) {
    if (!field) return;

    field.setCustomValidity(message);
    field.reportValidity();
}

// Display general messages for server or connection errors
function showFormMessage(message) {
    messageElement.textContent = message;
}
// Validate ingredient name characters
function isValidIngredientName(name) {
    const allowedCharacters = /^[A-Za-z0-9\s&'().,%\/-]+$/;
    const containsLetter = /[A-Za-z]/.test(name);

    return containsLetter && allowedCharacters.test(name);
}

// Validate recipe name characters
function isValidRecipeName(name) {
    const allowedCharacters = /^[A-Za-z0-9\s&'().,%\/-]+$/;
    const containsLetter = /[A-Za-z]/.test(name);

    return containsLetter && allowedCharacters.test(name);
}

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

// Validate ingredient names, including duplicate names
function updateIngredientNameValidation() {
    const ingredientNames = new Set();

    const ingredientRows = ingredientList.querySelectorAll(".ingredient-row");

    for (const row of ingredientRows) {
        const nameInput = row.querySelector(".ingredient-name");
        const name = nameInput.value.trim();

        if (name === "") {
            nameInput.setCustomValidity("Please enter an ingredient name.");
            continue;
        }

        if (name.length < 3) {
            nameInput.setCustomValidity("Ingredient name must be at least 3 characters.");
            continue;
        }
        if (!isValidIngredientName(name)) {
            nameInput.setCustomValidity(
                "Ingredient name must contain letters and only use valid characters."
            );
            continue;
        }

        const normalizedName = name.toLowerCase();

        if (ingredientNames.has(normalizedName)) {
            nameInput.setCustomValidity(
                "This ingredient has already been added. Please enter a different ingredient."
            );
        } else {
            nameInput.setCustomValidity("");
        }

        ingredientNames.add(normalizedName);
    }
}

// Set up validation for an ingredient name field
function setupIngredientNameValidation(row) {
    const nameInput = row.querySelector(".ingredient-name");

    nameInput.addEventListener("input", updateIngredientNameValidation);
    nameInput.addEventListener("change", updateIngredientNameValidation);
}

// Custom validation messages for existing ingredient rows
ingredientList.querySelectorAll(".ingredient-row").forEach(row => {

    setupIngredientNameValidation(row);

    setRequiredFieldMessage(
        row.querySelector(".ingredient-quantity"),
        "Please enter an ingredient quantity."
    );

    setRequiredFieldMessage(
        row.querySelector(".ingredient-unit"),
        "Please select an ingredient unit."
    );
});

updateIngredientNameValidation();

// Add a new ingredient row
addIngredientBtn.addEventListener("click", function () {
    const newIngredientRow = document.createElement("div");
    newIngredientRow.classList.add("ingredient-row");

    newIngredientRow.innerHTML = `
        <div class="form-group">
            <label>Ingredient Name:</label>
            <input type="text" class="ingredient-name"
                   placeholder="e.g. Rice" minlength="3" required>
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

    // Custom messages for newly added ingredient fields
    setupIngredientNameValidation(newIngredientRow);

    setRequiredFieldMessage(
        newIngredientRow.querySelector(".ingredient-quantity"),
        "Please enter an ingredient quantity."
    );

    setRequiredFieldMessage(
        newIngredientRow.querySelector(".ingredient-unit"),
        "Please select an ingredient unit."
    );

    ingredientList.appendChild(newIngredientRow);

    // Refresh ingredient validation
    updateIngredientNameValidation();
});

// Remove an ingredient row
ingredientList.addEventListener("click", function (event) {
    if (event.target.classList.contains("remove-ingredient")) {
        const ingredientRows = ingredientList.querySelectorAll(".ingredient-row");

        if (ingredientRows.length > 1) {
            event.target.closest(".ingredient-row").remove();
            updateIngredientNameValidation();
        } else {
            showFieldError(
                ingredientList.querySelector(".ingredient-name"),
                "At least one ingredient is required."
            );
        }
    }
});

// Get main recipe fields
const recipeNameInput = document.getElementById("name");
const descriptionInput = document.getElementById("description");
const categoryInput = document.getElementById("category");
const instructionsInput = document.getElementById("instructions");

const prepTimeInput = document.getElementById("prepTime");
const cookTimeInput = document.getElementById("cookTime");
const servingsInput = document.getElementById("servings");

// Custom messages for required recipe fields
setRequiredFieldMessage(
    recipeNameInput,
    "Please enter a recipe name.",
    3,
    "Recipe name must be at least 3 characters."
);

setRequiredFieldMessage(
    descriptionInput,
    "Please enter a recipe description.",
    10,
    "Description must be at least 10 characters."
);

setRequiredFieldMessage(
    categoryInput,
    "Please select a recipe category."
);

setRequiredFieldMessage(
    instructionsInput,
    "Please enter the cooking instructions.",
    10,
    "Instructions must be at least 10 characters."
);

// Custom messages for preparation details
setRequiredFieldMessage(
    prepTimeInput,
    "Please enter preparation time."
);

setRequiredFieldMessage(
    cookTimeInput,
    "Please enter cooking time."
);

setRequiredFieldMessage(
    servingsInput,
    "Please enter the number of servings."
);

// Clear general messages when the user edits the form
createRecipeForm.addEventListener("input", function () {
    messageElement.textContent = "";
});

createRecipeForm.addEventListener("change", function () {
    messageElement.textContent = "";
});

// Refresh validation messages after resetting the form
createRecipeForm.addEventListener("reset", function () {
    setTimeout(() => {
        createRecipeForm.querySelectorAll("input, textarea, select")
            .forEach(field => {
                field.dispatchEvent(new Event("input"));
            });

        updateIngredientNameValidation();
    }, 0);
});

// Display backend validation errors beside relevant fields
function showBackendError(message) {
    const errorMessage = String(message || "Unable to create recipe.");
    const lowerMessage = errorMessage.toLowerCase();

    if (lowerMessage.includes("recipe name") ||
        lowerMessage.includes("already exists")) {
        showFieldError(recipeNameInput, errorMessage);
    } else if (lowerMessage.includes("description")) {
        showFieldError(descriptionInput, errorMessage);
    } else if (lowerMessage.includes("instructions")) {
        showFieldError(instructionsInput, errorMessage);
    } else if (lowerMessage.includes("category")) {
        showFieldError(categoryInput, errorMessage);
    } else if (lowerMessage.includes("preparation time")) {
        showFieldError(prepTimeInput, errorMessage);
    } else if (lowerMessage.includes("cooking time")) {
        showFieldError(cookTimeInput, errorMessage);
    } else if (lowerMessage.includes("servings")) {
        showFieldError(servingsInput, errorMessage);
    } else if (lowerMessage.includes("ingredient")) {

        const rows = ingredientList.querySelectorAll(".ingredient-row");

        if (lowerMessage.includes("duplicate")) {
            const seen = new Set();

            for (const row of rows) {
                const field = row.querySelector(".ingredient-name");
                const normalizedName = field.value.trim().toLowerCase();

                if (seen.has(normalizedName)) {
                    showFieldError(field, errorMessage);
                    return;
                }

                seen.add(normalizedName);
            }
        }

        if (lowerMessage.includes("quantity")) {
            for (const row of rows) {
                const field = row.querySelector(".ingredient-quantity");
                const value = Number(field.value);

                if (!Number.isFinite(value) || value < 0.01) {
                    showFieldError(field, errorMessage);
                    return;
                }
            }

            showFieldError(rows[0].querySelector(".ingredient-quantity"), errorMessage);

        } else if (lowerMessage.includes("unit")) {
            for (const row of rows) {
                const field = row.querySelector(".ingredient-unit");

                if (!field.value) {
                    showFieldError(field, errorMessage);
                    return;
                }
            }

            showFieldError(rows[0].querySelector(".ingredient-unit"), errorMessage);

        } else {
            for (const row of rows) {
                const field = row.querySelector(".ingredient-name");

                if (
                    !field.value.trim() ||
                    field.value.trim().length < 3 ||
                    !isValidIngredientName(field.value.trim())
                ) {
                    showFieldError(field, errorMessage);
                    return;
                }
            }

            if (rows.length > 0) {
                showFieldError(
                    rows[0].querySelector(".ingredient-name"),
                    errorMessage
                );
            } else {
                showFormMessage(errorMessage);
            }
        }

    } else {
        showFormMessage(errorMessage);
    }
}

// Handle form submission
createRecipeForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    // Refresh duplicate ingredient validation
    updateIngredientNameValidation();

    // Check all HTML and custom validation rules
    if (!createRecipeForm.checkValidity()) {
        createRecipeForm.reportValidity();
        return;
    }

    // Get the main recipe details
    const recipeName = recipeNameInput.value.trim();
    const description = descriptionInput.value.trim();
    const category = categoryInput.value;
    const instructions = instructionsInput.value.trim();

    const prepTime = Number(prepTimeInput.value);
    const cookTime = Number(cookTimeInput.value);
    const servings = Number(servingsInput.value);

    // Validate required text fields
    if (!recipeName) {
        showFieldError(recipeNameInput, "Please enter a recipe name.");
        return;
    }

    if (recipeName.length < 3) {
        showFieldError(recipeNameInput, "Recipe name must be at least 3 characters.");
        return;
    }

    // Check recipe name characters
    if (!isValidRecipeName(recipeName)) {
        showFieldError(
            recipeNameInput,
            "Recipe name must contain letters and only use valid characters."
        );
        return;
    }


    if (!description) {
        showFieldError(descriptionInput, "Please enter a recipe description.");
        return;
    }

    if (description.length < 10) {
        showFieldError(descriptionInput, "Description must be at least 10 characters.");
        return;
    }

    if (!category) {
        showFieldError(categoryInput, "Please select a recipe category.");
        return;
    }

    if (!instructions) {
        showFieldError(instructionsInput, "Please enter the cooking instructions.");
        return;
    }

    if (instructions.length < 10) {
        showFieldError(instructionsInput, "Instructions must be at least 10 characters.");
        return;
    }

    // Validate preparation time
    if (!Number.isInteger(prepTime) || prepTime < 0) {
        showFieldError(
            prepTimeInput,
            "Preparation time must be a non-negative whole number."
        );
        return;
    }

    // Validate cooking time
    if (!Number.isInteger(cookTime) || cookTime < 0) {
        showFieldError(
            cookTimeInput,
            "Cooking time must be a non-negative whole number."
        );
        return;
    }

    // Validate servings
    if (!Number.isInteger(servings) || servings < 1) {
        showFieldError(
            servingsInput,
            "Servings must be a whole number of at least 1."
        );
        return;
    }

    // Get all ingredient rows
    const ingredientRows = ingredientList.querySelectorAll(".ingredient-row");

    // Check that at least one ingredient exists
    if (ingredientRows.length === 0) {
        showFormMessage("At least one ingredient is required.");
        return;
    }

    // Store ingredient names to check for duplicates
    const ingredientNames = new Set();

    // Validate each ingredient
    for (const row of ingredientRows) {
        const nameInput = row.querySelector(".ingredient-name");
        const quantityInput = row.querySelector(".ingredient-quantity");
        const unitInput = row.querySelector(".ingredient-unit");

        const name = nameInput.value.trim();
        const quantity = Number(quantityInput.value);
        const unit = unitInput.value;

        // Check ingredient name
        if (name === "") {
            showFieldError(nameInput, "Please enter an ingredient name.");
            return;
        }

        // Check minimum ingredient name length
        if (name.length < 3) {
            showFieldError(
                nameInput,
                "Ingredient name must be at least 3 characters."
            );
            return;
        }

        // Check ingredient name characters
        if (!isValidIngredientName(name)) {
            showFieldError(
                nameInput,
                "Ingredient name must contain letters and only use valid characters."
            );
            return;
        }


        // Check for duplicate ingredient names
        const normalizedName = name.toLowerCase();

        if (ingredientNames.has(normalizedName)) {
            showFieldError(
                nameInput,
                "This ingredient has already been added. Please enter a different ingredient."
            );
            return;
        }

        ingredientNames.add(normalizedName);

        // Check quantity
        if (!Number.isFinite(quantity) || quantity < 0.01) {
            showFieldError(
                quantityInput,
                "Ingredient quantity must be at least 0.01."
            );
            return;
        }

        // Check unit
        if (unit === "") {
            showFieldError(unitInput, "Please select an ingredient unit.");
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
            createRecipeForm.reset();
            messageElement.textContent = result.message;
            messageElement.className = "form-message success";
            // Tell the homepage to refresh the recipe list
            window.dispatchEvent(new Event("recipe-created"));
        } else {
            showBackendError(result.message);
        }

    } catch (error) {
        console.error("Error:", error);
        showFormMessage("Unable to connect to the server.");
    }
});
