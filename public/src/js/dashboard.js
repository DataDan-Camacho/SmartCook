import { auth, db } from './firebase-config.js';
import { signOut } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { collection, getDocs, orderBy, query } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// --- CAMBIO AQUÍ ---
// Cerrar sesión correctamente
const logoutBtn = document.getElementById('logout-btn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
        try {
            await signOut(auth);
            window.location.href = '/index.html';
        } catch (error) {
            console.error("Error al salir:", error);
        }
    });
} else {
    console.error("No encontré el botón logout-btn"); // Esto te dirá en la consola si falta el ID
}
// -------------------

// Cargar Recetas
async function loadRecipes() {
    const container = document.getElementById('recipes-container');
    const q = query(collection(db, "recipes"), orderBy("createdAt", "desc"));
    const snapshot = await getDocs(q);

    container.innerHTML = '';
    
    snapshot.forEach(doc => {
        const data = doc.data();
        const recipeId = doc.id; 

        container.innerHTML += `
            <a href="/recipe-details.html?id=${recipeId}" class="block bg-white p-4 rounded shadow hover:shadow-xl transition duration-300">
                <img src="${data.imageUrl}" class="w-full h-40 object-cover rounded">
                <h3 class="font-bold text-lg mt-2 text-gray-800">${data.title}</h3>
                <p class="text-sm text-gray-600 line-clamp-3">${data.instructions}</p>
                <span class="text-pink-500 text-sm font-bold mt-2 block">Ver receta →</span>
            </a>
        `;
    });
}
loadRecipes();

// API Externa
document.getElementById('api-btn').addEventListener('click', async () => {
    const res = await fetch('https://www.themealdb.com/api/json/v1/1/random.php');
    const data = await res.json();
    const meal = data.meals[0];
    document.getElementById('api-result').innerHTML = `
        <div class="mt-4 flex gap-4 items-center bg-white p-2 rounded border animate-pulse">
            <img src="${meal.strMealThumb}" class="w-16 h-16 rounded-full">
            <div>
                <p class="font-bold">${meal.strMeal}</p>
                <a href="${meal.strSource}" target="_blank" class="text-blue-500 text-sm">Ver receta original</a>
            </div>
        </div>
    `;
});