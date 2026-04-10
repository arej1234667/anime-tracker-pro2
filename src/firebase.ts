import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyByuiNeGa9wLQorl9s3QqMOad9iTQT2pmE",
  authDomain: "anime-tracker-3367e.firebaseapp.com",
  projectId: "anime-tracker-3367e",
  storageBucket: "anime-tracker-3367e.firebasestorage.app",
  messagingSenderId: "954807318576",
  appId: "1:954807318576:web:23203821c56d84177855f5",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);