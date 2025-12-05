import { db, auth } from './firebase-config.js';
import { collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// --- TUS DATOS DE CLOUDINARY ---
const CLOUDINARY_URL = "https://api.cloudinary.com/v1_1/dpuomxpif/image/upload";
const UPLOAD_PRESET = "smartcook"; 

const form = document.getElementById('create-recipe-form');

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('button');
    btn.textContent = "Subiendo...";
    btn.disabled = true;

    try {
        // 1. Subir Foto
        const file = document.getElementById('image-file').files[0];
        const formData = new FormData();
        formData.append('file', file);
        formData.append('upload_preset', UPLOAD_PRESET);

        const res = await fetch(CLOUDINARY_URL, { method: 'POST', body: formData });
        const data = await res.json();

        // 2. Guardar Datos
        const title = document.getElementById('title').value;
        const instructions = document.getElementById('instructions').value;
        const ingInputs = document.querySelectorAll('input[name="ingredients"]');
        const ingredients = Array.from(ingInputs).map(i => i.value).filter(v => v !== "");

        await addDoc(collection(db, "recipes"), {
            title, ingredients, instructions,
            imageUrl: data.secure_url,
            userId: auth.currentUser.uid,
            createdAt: serverTimestamp()
        });

        window.location.href = '/dashboard.html';

    } catch (error) {
        console.error(error);
        alert("Error al subir receta");
        btn.disabled = false;
    }
});

// Botón + Ingrediente
document.getElementById('add-ingredient').addEventListener('click', () => {
    const div = document.getElementById('ingredients-list');
    const input = document.createElement('input');
    input.name = "ingredients";
    input.placeholder = "Otro ingrediente";
    input.className = "w-full p-2 border rounded mt-2";
    div.appendChild(input);
});