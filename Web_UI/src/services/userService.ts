import { deleteApp, initializeApp } from "firebase/app";
import {
  connectAuthEmulator, createUserWithEmailAndPassword, deleteUser, initializeAuth, inMemoryPersistence,
} from "firebase/auth";
import { QueryFetchPolicy } from "firebase/data-connect";
import { auth, dataConnect } from "../firebase/firebase";
import { createUser as createProfile, getCurrentUser, UserRole } from "@dataconnect/generated";

export type CreateUserInput = {
  firstName: string;
  lastName: string;
  username: string | null;
  email: string;
  password: string;
  role: UserRole;
};

let creationCount = 0;

export async function createUser(input: CreateUserInput) {
  const current = await getCurrentUser(dataConnect, { fetchPolicy: QueryFetchPolicy.SERVER_ONLY });
  const admin = current.data.users[0];
  if (!admin?.active || admin.role !== UserRole.ADMIN) {
    throw new Error("Only active administrators can create users.");
  }

  // A separate, temporary Auth instance keeps the administrator signed in (Firebase, n.d.)b.
  const app = initializeApp(auth.app.options, `create-user-${Date.now()}-${++creationCount}`);
  try {
    const newUserAuth = initializeAuth(app, { persistence: inMemoryPersistence });
    // Inherit the existing connection rather than silently switching backends.
    const connection = auth.emulatorConfig;
    if (connection) {
      connectAuthEmulator(newUserAuth, `${connection.protocol}://${connection.host}:${connection.port}`, { disableWarnings: true });
    }
    // Create the sign-in account on the temporary Auth instance (Firebase, n.d.)a
    const credential = await createUserWithEmailAndPassword(newUserAuth, input.email, input.password);
    try {
      // This mutation uses the administrator's Data Connect instance and checks
      // administrator access again on the server. Passwords never enter the profile.
      const { password: _password, ...profile } = input;
      const result = await createProfile(dataConnect, { id: credential.user.uid, ...profile });
      if (!result.data.user_insert?.id) throw new Error("User profile was not created.");
      return { id: credential.user.uid };
    } catch {
      try {
        // Remove the new sign-in account so a failed profile save leaves no orphan (Firebase, n.d.)c
        await deleteUser(credential.user);
      } catch {
        throw new Error("The profile could not be created and account cleanup failed. Check the account before retrying.");
      }
      throw new Error("Could not create the user profile. Please try again.");
    }
  } finally {
    // Cleanup must not turn a successful creation into a retry of the same account.
    await deleteApp(app).catch(() => {});
  }
}

// Firebase, n.d.a. Authenticate with Firebase using Password-Based Accounts using Javascript. [online] Available at: <https://firebase.google.com/docs/auth/web/password-auth> [Accessed 26 October 2026].
// Firebase, n.d.b. Authentication State Persistence. [online] Available at: <https://firebase.google.com/docs/auth/web/auth-state-persistence> [Accessed 26 October 2026].
// Firebase, n.d.c. Manage Users in Firebase. [online] Available at: <https://firebase.google.com/docs/auth/web/manage-users> [Accessed 26 October 2026].
