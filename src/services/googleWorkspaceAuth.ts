import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  User,
} from 'firebase/auth';
import { auth } from './firebaseClient';

export const WORKSPACE_SCOPES = [
  'https://www.googleapis.com/auth/calendar.events',
  'https://www.googleapis.com/auth/gmail.send',
] as const;

const workspaceProvider = new GoogleAuthProvider();
WORKSPACE_SCOPES.forEach((scope) => workspaceProvider.addScope(scope));
workspaceProvider.setCustomParameters({
  prompt: 'consent',
  access_type: 'online',
});

const cloudAuthProvider = new GoogleAuthProvider();
cloudAuthProvider.setCustomParameters({
  prompt: 'select_account',
});

let isSigningIn = false;
// In-memory only caching for OAuth access token (never localStorage/sessionStorage)
let cachedAccessToken: string | null = null;

export const initGoogleAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        if (onAuthFailure) onAuthFailure();
      }
    } else {
      cachedAccessToken = null;
      if (onAuthFailure) onAuthFailure();
    }
  });
};

export const subscribeAuthUser = (
  onChange: (user: User | null) => void
) => {
  return onAuthStateChanged(auth, (user) => {
    onChange(user);
  });
};

export const signInWithGoogleCloud = async (): Promise<User> => {
  isSigningIn = true;
  try {
    const result = await signInWithPopup(auth, cloudAuthProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (credential?.accessToken && !cachedAccessToken) {
      // Do not overwrite Workspace-scoped token if already present; basic token lacks Workspace scopes
    }
    return result.user;
  } finally {
    isSigningIn = false;
  }
};

export const signInWithGoogleWorkspace = async (): Promise<{
  user: User;
  accessToken: string;
}> => {
  isSigningIn = true;
  try {
    const result = await signInWithPopup(auth, workspaceProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('No se pudo obtener el token de acceso de Google Workspace.');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
};

export const getWorkspaceAccessToken = (): string | null => {
  return cachedAccessToken;
};

export const clearCachedWorkspaceToken = () => {
  cachedAccessToken = null;
};

export const signOutGoogleWorkspace = async () => {
  await auth.signOut();
  cachedAccessToken = null;
};
