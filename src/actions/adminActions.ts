import { releaseUserParas } from "./releaseUserParas";

/**
 * Example admin action: remove a user and release all their paras.
 * This would typically be called from an admin-only UI after user deletion
 * from Firebase Auth.
 *
 * IMPORTANT: The caller must ensure the requesting user has admin privileges.
 * This function does NOT authenticate the caller - that must be done at the UI/API layer.
 *
 * @param uid - The user ID to remove from paras (after deleting from Firebase Auth)
 */
export async function adminRemoveUser(uid: string): Promise<void> {
  // Release all paras owned by this user atomically
  await releaseUserParas(uid);

  // Note: The Firebase Auth user deletion should happen separately via
  // deleteUser(auth, uid) or Admin SDK on backend. This only handles paras.
}

// Alternative: If you have admin custom claims, you could guard like:
//
// import { getAuth } from "firebase/auth";
// export async function requireAdmin(uid: string): Promise<boolean> {
//   const user = await getAuth().getUser(uid);
//   return user.customClaims?.admin === true;
// }
