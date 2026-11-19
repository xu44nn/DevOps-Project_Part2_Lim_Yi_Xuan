function editRecipe(recipe) {

    document.getElementById('editRecipeId').value = recipe.id;

    document.getElementById('editName').value = recipe.name;
    document.getElementById('editCategory').value = recipe.category;
    document.getElementById('editDescription').value = recipe.description;
    document.getElementById('editInstructions').value = recipe.instructions;
    document.getElementById('editPrepTime').value = recipe.prepTime;
    document.getElementById('editCookTime').value = recipe.cookTime;
    document.getElementById('editServings').value = recipe.servings;

    const ingredientList = document.getElementById('editIngredientList');  // Display existing ingredients

    ingredientList.innerHTML = ''; // Clear previous ingredients

    recipe.ingredients.forEach((ingredient, index) => {  //Add an editable row for each ingredient
        addEditIngredient(ingredient);
    });

    document.getElementById('editRecipeModal').showModal();
}


function addEditIngredient(ingredient = {}) {
    const ingredientList = document.getElementById('editIngredientList');

    const row = document.createElement('div');
    row.className = 'ingredient-row';

    row.innerHTML = `
        <div class="form-group">
            <label>Ingredient Name:</label>
            <input type="text" class="edit-ingredient-name"
                   placeholder="e.g. Rice" required>
        </div>

        <div class="form-group">
            <label>Quantity:</label>
            <input type="number" class="edit-ingredient-quantity"
                   placeholder="e.g. 2" min="0.01"
                   step="any" required>
        </div>

        <div class="form-group">
            <label>Unit:</label>
            <select class="edit-ingredient-unit" required>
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

    // Fill in existing ingredient details
    row.querySelector('.edit-ingredient-name').value = ingredient.name || '';
    row.querySelector('.edit-ingredient-quantity').value = ingredient.quantity ?? '';
    row.querySelector('.edit-ingredient-unit').value = ingredient.unit || '';

    // Remove ingredient when clicked
    row.querySelector('.remove-ingredient').addEventListener('click', function () {
        row.remove();
    });

    ingredientList.appendChild(row);
}


document.getElementById('editRecipeForm').addEventListener('submit', async function (event) {
    event.preventDefault();

    // Get the selected recipe ID
    const id = document.getElementById('editRecipeId').value;

    // Collect all ingredients
    const ingredients = [];

    document.querySelectorAll('#editIngredientList .ingredient-row').forEach(row => {
        ingredients.push({
            name: row.querySelector('.edit-ingredient-name').value.trim(),
            quantity: Number(row.querySelector('.edit-ingredient-quantity').value),
            unit: row.querySelector('.edit-ingredient-unit').value
        });
    });

    // Collect the updated recipe details
    const updatedRecipe = {
        name: document.getElementById('editName').value.trim(),
        category: document.getElementById('editCategory').value,
        description: document.getElementById('editDescription').value.trim(),
        ingredients: ingredients,
        instructions: document.getElementById('editInstructions').value.trim(),
        prepTime: Number(document.getElementById('editPrepTime').value),
        cookTime: Number(document.getElementById('editCookTime').value),
        servings: Number(document.getElementById('editServings').value)
    };

    const message = document.getElementById('editMessage');

    // Frontend validation
    if (ingredients.length === 0) {
        message.textContent = 'Please add at least one ingredient.';
        return;
    }

    try {
        // Send PUT request to the backend
        const response = await fetch(`/update-recipe/${encodeURIComponent(id)}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(updatedRecipe)
        });

        const result = await response.json();

        message.textContent = result.message;

        if (response.ok) {
            alert('Recipe updated successfully!');
            document.getElementById('editRecipeModal').close();

            await loadRecipes();  // Refresh the recipe list after update
        }

    } catch (error) {
        console.error('Error updating recipe:', error);
        message.textContent = 'Unable to update recipe. Please try again.';
    }
});



document.getElementById('cancelEditBtn').addEventListener('click', function () {
    document.getElementById('editRecipeModal').close();
});


document.getElementById('editAddIngredientBtn').addEventListener('click', function () {
    addEditIngredient();
});



