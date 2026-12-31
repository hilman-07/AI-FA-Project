
const inventoryForm = document.getElementById("inventory-form");
const addIngredientButton = document.getElementById("add-ingredient");
const inventoryList = document.getElementById("inventory-list");
const emptyMessage = document.getElementById("inventory-empty");

// Edit dialog elements
const editDialog = document.getElementById("edit-dialog");
const editForm = document.getElementById("edit-form");
const editName = document.getElementById("edit-name");
const editQuantity = document.getElementById("edit-quantity");
const editExpiry = document.getElementById("edit-expiry");
const cancelEditButton = document.getElementById("cancel-edit");

const STORAGE_KEY = "gluttonBusterInventory";

let inventory = [];
let editingIndex = null;

// Load saved ingredients
try {
    const savedData = localStorage.getItem(STORAGE_KEY);
    inventory = savedData ? JSON.parse(savedData) : [];

    if (!Array.isArray(inventory)) {
        inventory = [];
    }
} catch (error) {
    console.error("Could not load inventory:", error);
    inventory = [];
}

// Save ingredients
function saveInventory() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(inventory));
}

// Display ingredients
function displayInventory() {


    /* ==================================
       DEMO MEAL GENERATOR
       ================================== */

    const generateMealPlanButton = document.getElementById("generate-meal-plan");
    const mealPlannerForm = document.getElementById("meal-planner-form");
    const mealResults = document.getElementById("meal-results");

    generateMealPlanButton.addEventListener("click", function () {

        // Check that the user has entered ingredients.
        if (!mealPlannerForm.reportValidity()) {
            return;
        }

        // Temporary sample recommendation.
        mealResults.innerHTML = `
        <h3>Demo Meal Recommendation</h3>

        <h4>Egg Fried Rice</h4>

        <p>
            A simple meal featuring cooked rice,
            eggs and vegetables.
        </p>

        <p><strong>Example ingredients:</strong></p>
        <ul>
            <li>Cooked rice</li>
            <li>Eggs</li>
            <li>Carrots</li>
            <li>Cooking oil</li>
            <li>Seasoning</li>
        </ul>

        <p><em>
            Demo only: This is a fixed example.
            It does not yet analyse your ingredients,
            dietary restrictions or inventory.
        </em></p>
    `;
    });

    inventoryList.innerHTML = "";

    inventory.forEach(function (ingredient, index) {
        const item = document.createElement("li");

        item.textContent =
            `${ingredient.name} - ${ingredient.quantity} ${ingredient.unit}`;


        if (ingredient.expiry) {
            item.textContent += ` (Expiry: ${ingredient.expiry})`;

            const [year, month, day] = ingredient.expiry.split("-").map(Number);

            const today = new Date();
            const todayDate = Date.UTC(
                today.getFullYear(),
                today.getMonth(),
                today.getDate()
            );

            const expiryDate = Date.UTC(year, month - 1, day);
            const daysLeft = Math.round(
                (expiryDate - todayDate) / (1000 * 60 * 60 * 24)
            );

            const badge = document.createElement("span");
            badge.classList.add("badge");

            if (daysLeft < 0) {
                badge.textContent = "Past expiry date";
                badge.classList.add("expired");
            } else if (daysLeft <= 3) {
                badge.textContent = daysLeft === 0
                    ? "Expires today"
                    : `Expires in ${daysLeft} day(s)`;
                badge.classList.add("soon");
            } else {
                badge.textContent = `${daysLeft} days left`;
                badge.classList.add("fresh");
            }

            item.appendChild(badge);
        }


        // Edit button
        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.type = "button";

        editButton.addEventListener("click", function () {
            editingIndex = index;

            // Fill the dialog with existing values
            editName.textContent = ingredient.name;
            editQuantity.value = ingredient.quantity;
            editExpiry.value = ingredient.expiry || "";

            // Open the edit window
            editDialog.showModal();
        });

        // Remove button
        const removeButton = document.createElement("button");
        removeButton.textContent = "Remove";
        removeButton.type = "button";

        removeButton.addEventListener("click", function () {
            inventory.splice(index, 1);

            saveInventory();
            displayInventory();
        });

        item.appendChild(editButton);
        item.appendChild(removeButton);
        inventoryList.appendChild(item);
    });

    emptyMessage.hidden = inventory.length > 0;
}

// Save changes from edit dialog
editForm.addEventListener("submit", function (event) {
    event.preventDefault();

    if (editingIndex === null) {
        return;
    }

    const quantity = Number(editQuantity.value);

    if (!Number.isFinite(quantity) || quantity <= 0) {
        alert("Please enter a valid quantity greater than 0.");
        return;
    }

    inventory[editingIndex].quantity = quantity;
    inventory[editingIndex].expiry = editExpiry.value;

    saveInventory();
    displayInventory();

    editDialog.close();
});

// Cancel editing
cancelEditButton.addEventListener("click", function () {
    editDialog.close();
});

// Clear the selected ingredient when the dialog closes
editDialog.addEventListener("close", function () {
    editingIndex = null;
});

// Add a new ingredient
addIngredientButton.addEventListener("click", function () {
    if (!inventoryForm.reportValidity()) {
        return;
    }

    const name = document.getElementById("ingredient-name").value.trim();
    const quantity = Number(document.getElementById("quantity").value);
    const unit = document.getElementById("unit").value;
    const expiry = document.getElementById("expiry-date").value;

    if (!name || !Number.isFinite(quantity) || quantity <= 0) {
        return;
    }

    const newIngredient = {
        name: name,
        quantity: quantity,
        unit: unit,
        expiry: expiry
    };

    inventory.push(newIngredient);

    saveInventory();
    displayInventory();
    inventoryForm.reset();
});

// Show saved ingredients when the page loads
displayInventory();
