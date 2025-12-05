import { db, auth } from './firebase-config.js';
import { doc, getDoc, updateDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// --- CONFIGURACIÓN CLOUDINARY (Pon los mismos datos que en create-recipe.js) ---
const CLOUD_NAME = "dpuomxpif"; 
const UPLOAD_PRESET = "smartcook"; 
const CLOUDINARY_URL = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;

// Obtener ID de la URL
const params = new URLSearchParams(window.location.search);
const recipeId = params.get('id');

// Verificar usuario
onAuthStateChanged(auth, (user) => {
    if (!user) window.location.href = '/index.html';
    else loadRecipeData();
});

// 1. CARGAR DATOS EXISTENTES
async function loadRecipeData() {
    if (!recipeId) return;
    
    const docRef = doc(db, "recipes", recipeId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
        const data = docSnap.data();
        
        // Rellenar campos simples
        document.getElementById('title').value = data.title;
        document.getElementById('instructions').value = data.instructions;
        document.getElementById('current-image').src = data.imageUrl;

        // Rellenar ingredientes (Loop)
        const ingredientsList = document.getElementById('ingredients-list');
        ingredientsList.innerHTML = ''; // Limpiar
        
        if (data.ingredients && data.ingredients.length > 0) {
            data.ingredients.forEach(ing => {
                addIngredientInput(ing);
            });
        } else {
            addIngredientInput(""); // Al menos uno vacío
        }
    } else {
        alert("Receta no encontrada");
        window.location.href = '/dashboard.html';
    }
}

// Función auxiliar para agregar inputs de ingredientes
function addIngredientInput(value = "") {
    const div = document.getElementById('ingredients-list');
    const input = document.createElement('input');
    input.name = "ingredients";
    input.value = value;
    input.className = "w-full p-3 bg-gray-50 border border-gray-200 rounded-lg mb-2";
    div.appendChild(input);
}

// Botón "+ Agregar otro"
document.getElementById('add-ingredient').addEventListener('click', () => addIngredientInput());

// 2. GUARDAR CAMBIOS (UPDATE)
const form = document.getElementById('edit-recipe-form');

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    btn.textContent = "Guardando...";
    btn.disabled = true;

    try {
        const title = document.getElementById('title').value;
        const instructions = document.getElementById('instructions').value;
        
        // Recoger ingredientes
        const ingInputs = document.querySelectorAll('input[name="ingredients"]');
        const ingredients = Array.from(ingInputs).map(i => i.value).filter(v => v.trim() !== "");

        // ¿Cambió la imagen?
        let imageUrl = document.getElementById('current-image').src; // Por defecto, la vieja
        const fileInput = document.getElementById('image-file');
        
        if (fileInput.files.length > 0) {
            // Si subió nueva foto, la mandamos a Cloudinary
            const formData = new FormData();
            formData.append('file', fileInput.files[0]);
            formData.append('upload_preset', UPLOAD_PRESET);

            const res = await fetch(CLOUDINARY_URL, { method: 'POST', body: formData });
            const data = await res.json();
            imageUrl = data.secure_url;
        }

        // ACTUALIZAR EN FIREBASE
        const docRef = doc(db, "recipes", recipeId);
        await updateDoc(docRef, {
            title: title,
            ingredients: ingredients,
            instructions: instructions,
            imageUrl: imageUrl
        });

        alert("¡Receta actualizada!");
        window.location.href = `/recipe-details.html?id=${recipeId}`;

    } catch (error) {
        console.error(error);
        alert("Error al actualizar: " + error.message);
        btn.textContent = "Guardar Cambios 💾";
        btn.disabled = false;
    }
});