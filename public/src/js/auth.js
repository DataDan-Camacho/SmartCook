import { auth } from './firebase-config.js';
import { 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    GoogleAuthProvider,
    signInWithPopup,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

const registerForm = document.getElementById('register-form');
const loginForm = document.getElementById('login-form');
const googleBtn = document.getElementById('google-btn');

// Login con Google
if (googleBtn) {
    googleBtn.addEventListener('click', async () => {
        const provider = new GoogleAuthProvider();
        try {
            await signInWithPopup(auth, provider);
            window.location.href = '/dashboard.html';
        } catch (error) {
            console.error(error);
            alert("Error con Google");
        }
    });
}

// Registro Correo
if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        try {
            await createUserWithEmailAndPassword(auth, email, password);
            window.location.href = '/dashboard.html';
        } catch (error) {
            alert("Error: " + error.message);
        }
    });
}

// Login Correo
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        try {
            await signInWithEmailAndPassword(auth, email, password);
            window.location.href = '/dashboard.html';
        } catch (error) {
            alert("Datos incorrectos");
        }
    });
}

// Seguridad de Rutas
onAuthStateChanged(auth, (user) => {
    const path = window.location.pathname;
    const isLoginOrRegister = path.includes('index.html') || path.includes('register.html') || path === '/';
    
    // Si NO hay usuario y NO estamos en login/registro -> Fuera
    if (!user && !isLoginOrRegister) {
        window.location.href = '/index.html';
    }
    // Si HAY usuario y estamos en login/registro -> Adentro
    if (user && isLoginOrRegister) {
        window.location.href = '/dashboard.html';
    }
});