import { db, auth } from './firebase-config.js';
import { doc, getDoc, deleteDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

const loader = document.getElementById('loader');
const content = document.getElementById('recipe-content');
const params = new URLSearchParams(window.location.search);
const recipeId = params.get('id');

// Variable global para guardar al usuario actual
let currentUser = null;

// 1. Esperar a que Firebase nos diga quién está logueado
onAuthStateChanged(auth, (user) => {
    if (user) {
        currentUser = user;
        loadRecipeDetails(); // Cargamos la receta SOLO cuando sabemos quién es el usuario
    } else {
        window.location.href = '/index.html';
    }
});

async function loadRecipeDetails() {
    if (!recipeId) return;

    try {
        const docRef = doc(db, "recipes", recipeId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            const data = docSnap.data();
            renderRecipe(data);
        } else {
            loader.innerHTML = '<p class="text-red-500">Receta no encontrada.</p>';
        }
    } catch (error) {
        console.error(error);
    }
}

function renderRecipe(data) {
    document.getElementById('recipe-title').textContent = data.title;
    document.getElementById('recipe-image').src = data.imageUrl;
    document.getElementById('instructions-text').textContent = data.instructions;
    
    // Renderizar Ingredientes
    const ingList = document.getElementById('ingredients-list');
    ingList.innerHTML = ''; 
    if (data.ingredients) {
        data.ingredients.forEach(ing => {
            const li = document.createElement('li');
            li.textContent = `• ${ing}`;
            ingList.appendChild(li);
        });
    }

    // --- AQUÍ EMPIEZA EL CAMBIO (BOTONES EDITAR Y BORRAR) ---
    const actionsDiv = document.getElementById('owner-actions');
    
    // Verificamos: ¿El usuario actual es el dueño de la receta?
    if (currentUser && data.userId === currentUser.uid) {
        
        actionsDiv.className = "flex gap-3"; // Esto pone los botones uno al lado del otro
        
        actionsDiv.innerHTML = `
            <a href="/edit-recipe.html?id=${recipeId}" class="bg-blue-100 text-blue-600 px-4 py-2 rounded-lg font-bold hover:bg-blue-500 hover:text-white transition text-sm flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Editar
            </a>

            <button id="btn-delete" class="bg-red-100 text-red-600 px-4 py-2 rounded-lg font-bold hover:bg-red-500 hover:text-white transition text-sm flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Borrar
            </button>
        `;

        // Lógica del botón borrar
        document.getElementById('btn-delete').addEventListener('click', async () => {
            const confirmDelete = confirm("¿Estás seguro de borrar esta receta? No se puede deshacer.");
            if (confirmDelete) {
                try {
                    await deleteDoc(doc(db, "recipes", recipeId));
                    alert("Receta eliminada correctamente.");
                    window.location.href = '/dashboard.html';
                } catch (error) {
                    alert("Error al borrar: " + error.message);
                }
            }
        });
    }
    // -----------------------------

    loader.classList.add('hidden');
    content.classList.remove('hidden');
}