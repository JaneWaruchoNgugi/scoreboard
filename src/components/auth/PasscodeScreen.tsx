import { useEffect, useState } from "react";
import { unlockWithPasscode } from "../../firebase/auth";

interface Props {
    onUnlocked: () => void;
}

const MAX_ATTEMPTS = 3;
const LOCKOUT_MS = 60_000;

/** Shown when the page loads, before anything else. Asks for the one passcode. */
export function PasscodeScreen({ onUnlocked }: Props) {
    const [passcode, setPasscode] = useState("");
    const [show, setShow] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [attempts, setAttempts] = useState(0);
    const [lockedUntil, setLockedUntil] = useState<number | null>(null);
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        if (!lockedUntil) return;
        const id = setInterval(() => {
            const t = Date.now();
            setNow(t);
            if (t >= lockedUntil) {
                setLockedUntil(null);
                setAttempts(0);
            }
        }, 500);
        return () => clearInterval(id);
    }, [lockedUntil]);

    const locked = lockedUntil !== null && now < lockedUntil;
    const secondsLeft = lockedUntil ? Math.max(0, Math.ceil((lockedUntil - now) / 1000)) : 0;

    const submit = async (e?: React.FormEvent) => {
        e?.preventDefault();
        if (busy || locked) return;
        if (!passcode) { setError("Enter the passcode."); return; }
        setBusy(true);
        setError(null);
        const res = await unlockWithPasscode(passcode);
        setBusy(false);
        if (res.ok) {
            onUnlocked();
            return;
        }
        setPasscode("");
        if (res.reason === "wrong-passcode") {
            const next = attempts + 1;
            setAttempts(next);
            if (next >= MAX_ATTEMPTS) {
                setNow(Date.now());
                setLockedUntil(Date.now() + LOCKOUT_MS);
                setError("Too many wrong tries.");
            } else {
                setError(`Wrong passcode. ${MAX_ATTEMPTS - next} ${MAX_ATTEMPTS - next === 1 ? "try" : "tries"} left.`);
            }
        } else {
            setError("Couldn't reach the server. Check your connection and try again.");
            console.error("Unlock failed:", res.message);
        }
    };

    const disabled = busy || locked;

    return (
        <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg)", padding: 16 }}>
            <form onSubmit={submit} style={{ background: "var(--surface)", border: "1px solid var(--surface3)", borderRadius: 20, padding: "36px 28px", display: "flex", flexDirection: "column", gap: 16, width: "100%", maxWidth: 360 }}>
                <div style={{ textAlign: "center", fontFamily: "'Bebas Neue', sans-serif", fontSize: 40, letterSpacing: "0.12em", color: "var(--cyan)" }}>
                    BONGO QUIZ
                </div>
                <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 13, color: "var(--text2)" }}>
                    Passcode
                    <div style={{ display: "flex", gap: 8 }}>
                        <input
                            value={passcode}
                            onChange={(e) => { setPasscode(e.target.value.slice(0, 128)); setError(null); }}
                            type={show ? "text" : "password"}
                            autoComplete="current-password"
                            autoFocus
                            disabled={disabled}
                            style={{ flex: 1, minWidth: 0, padding: "12px 14px", borderRadius: 10, border: "1px solid var(--surface3)", background: "var(--surface2)", color: "var(--text)", fontSize: 18, outline: "none" }}
                        />
                        <button type="button" onClick={() => setShow((s) => !s)} disabled={disabled} style={{ padding: "0 12px", borderRadius: 10, border: "1px solid var(--surface3)", background: "var(--surface2)", color: "var(--text2)", fontSize: 13, cursor: "pointer" }}>
                            {show ? "Hide" : "Show"}
                        </button>
                    </div>
                </label>
                {error && <div role="alert" style={{ color: "#ff4d4d", fontSize: 13 }}>{locked ? `Too many wrong tries. Try again in ${secondsLeft}s.` : error}</div>}
                <button type="submit" disabled={disabled} style={{ padding: "12px 0", borderRadius: 10, border: "none", background: "var(--cyan)", color: "#000", fontWeight: 700, fontSize: 15, cursor: disabled ? "default" : "pointer", opacity: disabled ? 0.6 : 1 }}>
                    {busy ? "Checking…" : "Unlock"}
                </button>
            </form>
        </div>
    );
}
