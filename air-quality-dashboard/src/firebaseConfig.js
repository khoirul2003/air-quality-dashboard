import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyBRJX9-GB1-TW8AXek5qSy1KTZQnQTlvng",
  authDomain: "wokwi-air-quality.firebaseapp.com",
  databaseURL: "https://wokwi-air-quality-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "wokwi-air-quality",
  storageBucket: "wokwi-air-quality.firebasestorage.app",
  messagingSenderId: "758575845406",
  appId: "1:758575845406:web:58c4b9e89635762410de0f"
};

const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);