// src/plugins/firebase.js

// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// 1. IMPORTACIÓN: Importa la función getFirestore
import { getFirestore } from "firebase/firestore"; 

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBV4xccNsOx01rjx-JOMYJHijPQRL3ztRU",
  authDomain: "proyectointegradorbd.firebaseapp.com",
  projectId: "proyectointegradorbd",
  storageBucket: "proyectointegradorbd.firebasestorage.app",
  messagingSenderId: "887411675681",
  appId: "1:887411675681:web:e82253381c26139d7b4960",
  measurementId: "G-J1VPZ64KSC"
};

// Initialize Firebase App
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

// 2. INICIALIZACIÓN: Inicializa el servicio de Firestore (la base de datos)
const db = getFirestore(app); 

// 3. EXPORTACIÓN: Exporta la instancia 'db' para que HomeView.vue pueda usarla.
export { db };