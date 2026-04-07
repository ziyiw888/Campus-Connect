import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyDXJRGym39F-hT1BDEF2vIVX-3YnP-_cE0",
  authDomain: "campusconnect-96714.firebaseapp.com",
  databaseURL: "https://campusconnect-96714-default-rtdb.firebaseio.com",
  projectId: "campusconnect-96714",
  storageBucket: "campusconnect-96714.firebasestorage.app",
  messagingSenderId: "1065405044494",
  appId: "1:1065405044494:web:7448b52f56c0497a5e295f"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const database = getDatabase(app);