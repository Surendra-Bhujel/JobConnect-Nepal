import { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  onAuthStateChanged,
  signOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  updateProfile,
} from "firebase/auth";
import { auth } from "../config/firebase";
import api from "../services/api";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [dbUser, setDbUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const registering = useRef(false);

  const loadProfile = async () => {
    try {
      const { data } = await api.get("/auth/me");
      setDbUser(data.user);
      return data.user;
    } catch {
      setDbUser(null);
      return null;
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      //  guard against registration race
      if (user && !registering.current) await loadProfile();
      if (!user) setDbUser(null);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const registerWithEmail = async ({ name, email, password, role }) => {
    registering.current = true;
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName: name });
      try {
        const { data } = await api.post("/auth/register", { name, role });
        setDbUser(data.user);
      } catch (err) {
        // ✅ KEPT: rollback Firebase account so user can retry cleanly
        try {
          await cred.user.delete();
        } catch (rollbackErr) {
          console.error("Failed to rollback Firebase user:", rollbackErr);
        }
        throw err;
      }
    } finally {
      registering.current = false;
    }
  };

  const registerWithGoogle = async (role) => {
    registering.current = true;
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
      try {
        const { data } = await api.post("/auth/register", { role });
        setDbUser(data.user);
      } catch (err) {
        if (err.response?.status === 409) {
          await loadProfile(); // already registered — just load
        } else {
          await signOut(auth);
          throw err;
        }
      }
    } finally {
      registering.current = false;
    }
  };

  const loginWithEmail = async (email, password) => {
    await signInWithEmailAndPassword(auth, email, password);
    const user = await loadProfile();
    if (!user) {
      await signOut(auth);
      throw new Error("Account not found in JobConnect. Please register.");
    }
  };

  const loginWithGoogle = async () => {
    await signInWithPopup(auth, new GoogleAuthProvider());
    const user = await loadProfile();
    if (!user) {
      await signOut(auth);
      throw new Error("No account found. Please register first.");
    }
  };

  const logout = () => signOut(auth);

  return (
    <AuthContext.Provider
      value={{
        dbUser,
        loading,
        registerWithEmail,
        registerWithGoogle,
        loginWithEmail,
        loginWithGoogle,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}