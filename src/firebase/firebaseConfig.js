import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAtXzek-vN-qV9NtlFuXPXIrUYcEtRfqBE",
  authDomain: "billbanao-42c32.firebaseapp.com",
  projectId: "billbanao-42c32",
  storageBucket: "billbanao-42c32.firebasestorage.app",
  messagingSenderId: "189682181053",
  appId: "1:189682181053:web:3b7d9125dcd6faad7a28d4",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);