import { db } from './firebase';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';

const DEFAULT_QUOTAS: Record<string, number> = {
  'llama-3.3-70b-versatile': 5,
  'meta-llama/llama-4-scout-17b-16e-instruct': 10,
  'moonshotai/kimi-k2-instruct-0905': 20,
  'openai/gpt-oss-120b': 20
};

// Encode model ID for Firestore (replace . and / with _)
const encodeModelId = (id: string) => id.replace(/\./g, '_DOT_').replace(/\//g, '_SLASH_');
const decodeModelId = (id: string) => id.replace(/_DOT_/g, '.').replace(/_SLASH_/g, '/');

export interface UserData {
  email: string;
  name: string;
  role: 'USER' | 'ADMIN' | 'SUPERVISOR';
  quotas: Record<string, number>;
  createdAt: number;
  lastLogin: number;
}

// Get or create user document
export async function getUserData(uid: string, email: string, name: string): Promise<UserData> {
  const userRef = doc(db, 'users', uid);
  const userSnap = await getDoc(userRef);
  
  if (userSnap.exists()) {
    const data = userSnap.data();
    // Update last login
    await updateDoc(userRef, { lastLogin: Date.now() });
    
    // Decode quotas
    const decodedQuotas: Record<string, number> = {};
    if (data.quotas) {
      Object.entries(data.quotas).forEach(([key, value]) => {
        decodedQuotas[decodeModelId(key)] = value as number;
      });
    }
    
    return { ...data, quotas: decodedQuotas } as UserData;
  }
  
  // Create new user with default quotas (encoded)
  const encodedQuotas: Record<string, number> = {};
  Object.entries(DEFAULT_QUOTAS).forEach(([key, value]) => {
    encodedQuotas[encodeModelId(key)] = value;
  });
  
  const newUser = {
    email,
    name,
    role: 'USER',
    quotas: encodedQuotas,
    createdAt: Date.now(),
    lastLogin: Date.now()
  };
  
  await setDoc(userRef, newUser);
  return { ...newUser, quotas: DEFAULT_QUOTAS } as UserData;
}

// Deduct quota for a model
export async function deductQuota(uid: string, modelId: string): Promise<boolean> {
  const userRef = doc(db, 'users', uid);
  const userSnap = await getDoc(userRef);
  
  if (!userSnap.exists()) return false;
  
  const data = userSnap.data();
  const encodedId = encodeModelId(modelId);
  const currentQuota = data.quotas?.[encodedId] ?? 0;
  
  if (currentQuota <= 0) return false;
  
  await updateDoc(userRef, {
    [`quotas.${encodedId}`]: currentQuota - 1
  });
  
  return true;
}

// Refund quota (on error)
export async function refundQuota(uid: string, modelId: string): Promise<void> {
  const userRef = doc(db, 'users', uid);
  const userSnap = await getDoc(userRef);
  
  if (!userSnap.exists()) return;
  
  const data = userSnap.data();
  const encodedId = encodeModelId(modelId);
  const currentQuota = data.quotas?.[encodedId] ?? 0;
  
  await updateDoc(userRef, {
    [`quotas.${encodedId}`]: currentQuota + 1
  });
}

// Admin: Update quota
export async function updateQuota(uid: string, modelId: string, amount: number): Promise<void> {
  const userRef = doc(db, 'users', uid);
  const userSnap = await getDoc(userRef);
  
  if (!userSnap.exists()) return;
  
  const data = userSnap.data();
  const encodedId = encodeModelId(modelId);
  const currentQuota = data.quotas?.[encodedId] ?? 0;
  
  await updateDoc(userRef, {
    [`quotas.${encodedId}`]: Math.max(0, currentQuota + amount)
  });
}

// Get user quotas
export async function getUserQuotas(uid: string): Promise<Record<string, number>> {
  const userRef = doc(db, 'users', uid);
  const userSnap = await getDoc(userRef);
  
  if (!userSnap.exists()) return { ...DEFAULT_QUOTAS };
  
  const data = userSnap.data();
  const decodedQuotas: Record<string, number> = {};
  
  if (data.quotas) {
    Object.entries(data.quotas).forEach(([key, value]) => {
      decodedQuotas[decodeModelId(key)] = value as number;
    });
  }
  
  return decodedQuotas;
}


// Admin: Get all users
export async function getAllUsers(): Promise<UserData[]> {
  const { collection, getDocs } = await import('firebase/firestore');
  const usersRef = collection(db, 'users');
  const snapshot = await getDocs(usersRef);
  
  const users: UserData[] = [];
  snapshot.forEach((doc) => {
    const data = doc.data();
    // Decode quotas
    const decodedQuotas: Record<string, number> = {};
    if (data.quotas) {
      Object.entries(data.quotas).forEach(([key, value]) => {
        decodedQuotas[decodeModelId(key)] = value as number;
      });
    }
    users.push({ 
      ...data, 
      quotas: decodedQuotas,
      uid: doc.id 
    } as UserData & { uid: string });
  });
  
  return users;
}

// Admin: Update quota for any user
export async function adminUpdateUserQuota(targetUid: string, modelId: string, amount: number): Promise<void> {
  const userRef = doc(db, 'users', targetUid);
  const userSnap = await getDoc(userRef);
  
  if (!userSnap.exists()) return;
  
  const data = userSnap.data();
  const encodedId = encodeModelId(modelId);
  const currentQuota = data.quotas?.[encodedId] ?? 0;
  
  await updateDoc(userRef, {
    [`quotas.${encodedId}`]: Math.max(0, currentQuota + amount)
  });
}

// Update user role (for admin promotion)
export async function updateUserRole(uid: string, role: 'USER' | 'ADMIN' | 'SUPERVISOR'): Promise<void> {
  const userRef = doc(db, 'users', uid);
  await updateDoc(userRef, { role });
}

// Refresh user quotas from Firestore (for F5/manual refresh)
export async function refreshUserQuotas(uid: string): Promise<Record<string, number>> {
  return getUserQuotas(uid);
}
