import { useEffect, useState } from 'react';
import { auth, db, OperationType, handleFirestoreError } from '../firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, setDoc, collection, getDocs } from 'firebase/firestore';
import { mockHackathons, mockUsers } from '../data/mockData';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        try {
          const docRef = doc(db, 'users', u.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            setProfile(docSnap.data());
          } else {
            // Create default profile if not exists
            const newProfile = {
              uid: u.uid,
              name: u.displayName || 'New User',
              email: u.email,
              skills: [],
              interests: [],
              experienceLevel: 'Beginner',
              availability: 2,
              avatar: u.photoURL || `https://i.pravatar.cc/150?u=${u.uid}`
            };
            await setDoc(docRef, newProfile);
            setProfile(newProfile);
          }
        } catch (error) {
          console.error("Profile Fetch Error:", error);
          // We don't throw here to avoid crashing the auth state
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  return { user, profile, loading };
}

export async function seedDatabase() {
  try {
    console.log("Starting database seeding...");
    const hackathonsSnap = await getDocs(collection(db, 'hackathons'));
    console.log("Hackathons count:", hackathonsSnap.size);
    if (hackathonsSnap.empty) {
      console.log("Seeding hackathons...");
      for (const h of mockHackathons) {
        await setDoc(doc(db, 'hackathons', h.id), h);
      }
      console.log("Hackathons seeded.");
    }
    
    const usersSnap = await getDocs(collection(db, 'users'));
    console.log("Users count:", usersSnap.size);
    if (usersSnap.size < 2) { 
      console.log("Seeding mock users...");
      for (const u of mockUsers) {
        await setDoc(doc(db, 'users', u.uid), u);
      }
      console.log("Mock users seeded.");
    }
    console.log("Seeding complete.");
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seeding');
  }
}
