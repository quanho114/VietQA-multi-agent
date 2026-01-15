import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, GithubAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyB1Y6NeuK_xEBt0NNJ45_9SYA-MkQ2zSXw",
  authDomain: "vietqa-multi-agent.firebaseapp.com",
  projectId: "vietqa-multi-agent",
  storageBucket: "vietqa-multi-agent.firebasestorage.app",
  messagingSenderId: "810038854333",
  appId: "1:810038854333:web:71e196a6fe0474cf74edd4"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Auth
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const githubProvider = new GithubAuthProvider();

// Firestore
export const db = getFirestore(app);

export default app;
