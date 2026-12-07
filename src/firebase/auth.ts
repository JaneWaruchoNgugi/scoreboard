// ─── Passcode lock ─────────────────────────────────────────────────────────
// There are no user accounts. One secret passcode unlocks the scoreboard.
// • The passcode lives in the database at auth/passcode. The database rules
//   (database.rules.json) stop any website visitor from reading or changing
//   it; only the owner can, in the Firebase console. It is never in the code.
// • To unlock, a device signs in anonymously with Firebase (no name, no
//   account) and writes the passcode it typed to auth/devices/<its id>. The
//   rules reject that write unless it matches auth/passcode exactly.
// • The scoreboard data can only be read or written by a device whose saved
//   passcode still matches. Changing the passcode therefore locks every device.

import { getAuth, connectAuthEmulator, signInAnonymously, signOut, onAuthStateChanged } from "firebase/auth";
import type { User } from "firebase/auth";
import { ref, set, get, remove, serverTimestamp } from "firebase/database";
import { app, db, SCORE_REF, USE_EMULATORS } from "./index";

export const auth = getAuth(app);
if (USE_EMULATORS) connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });

/** Resolves once Firebase has restored this device's saved sign-in, if any. */
function waitForAuth(): Promise<User | null> {
    return new Promise((resolve) => {
        const unsub = onAuthStateChanged(auth, (user) => {
            unsub();
            resolve(user);
        });
    });
}

function isPermissionError(err: unknown): boolean {
    const code = (err as { code?: string })?.code ?? "";
    const msg = err instanceof Error ? err.message : String(err);
    return code.includes("permission") || /permission/i.test(msg);
}

/** True when this device is unlocked (its saved passcode still matches). */
export async function isUnlocked(): Promise<boolean> {
    const user = await waitForAuth();
    if (!user) return false;
    try {
        await get(ref(db, SCORE_REF));
        return true;
    } catch (err) {
        if (isPermissionError(err)) return false;
        throw err;
    }
}

export type UnlockResult = { ok: true } | { ok: false; reason: "wrong-passcode" | "error"; message?: string };

/** Unlock this device with the passcode. */
export async function unlockWithPasscode(passcode: string): Promise<UnlockResult> {
    try {
        const user = auth.currentUser ?? (await signInAnonymously(auth)).user;
        try {
            await set(ref(db, `auth/devices/${user.uid}`), { passcode, at: serverTimestamp() });
        } catch (err) {
            if (isPermissionError(err)) return { ok: false, reason: "wrong-passcode" };
            throw err;
        }
        return { ok: true };
    } catch (err) {
        return { ok: false, reason: "error", message: err instanceof Error ? err.message : String(err) };
    }
}

/** Lock this device again. */
export async function lock(): Promise<void> {
    const user = auth.currentUser;
    if (user) {
        try {
            await remove(ref(db, `auth/devices/${user.uid}`));
        } catch {
            // Already invalid (e.g. passcode changed); nothing to clean up.
        }
    }
    await signOut(auth);
}
