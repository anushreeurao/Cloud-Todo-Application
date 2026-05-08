import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";


const firebaseConfig = {
  apiKey: "AIzaSyCX-OkD6rKeeZHHZrkwGZ9uFyXz5qFHCTI",
  authDomain: "cloud-todo-f2ac2.firebaseapp.com",
  projectId: "cloud-todo-f2ac2",
  storageBucket: "cloud-todo-f2ac2.appspot.com", // fix this also
  messagingSenderId: "182783124153",
  appId: "1:182783124153:web:f8183ee1b885d74eccb168"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);