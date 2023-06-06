import { initializeApp } from "firebase/app";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
// it is ok to expose this key since it is only used in the client
const firebaseConfig = {
  apiKey: "REDACTED_FIREBASE_WEB_KEY",
  authDomain: "personal-website-ed00e.firebaseapp.com",
  projectId: "personal-website-ed00e",
  storageBucket: "personal-website-ed00e.appspot.com",
  messagingSenderId: "782244302543",
  appId: "1:782244302543:web:54e20c9e26f50eb19231ba",
};

export const app = initializeApp(firebaseConfig);
