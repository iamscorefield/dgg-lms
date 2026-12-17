"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { createBrowser } from "@/lib/supabase-client";
import { AVATAR_EMOJI } from "@/lib/family-shared";
import { postJson } from "@/lib/family-client";
import PinInput from "@/components/family/PinInput";
import Modal from "@/components/family/Modal";

type Kid = { id: string; name: string; avatar: string; status: string };

type Dialog =
  | { kind: "child"; kid: Kid }
  | { kind: "parent"; next: string }
  | { kind: "create-pin"; next: string }
  | { kind: "forgot-pin"; next: string }
  | null;

export default function FamilyPicker({
  kids,
  parentName,
  hasParentPin,
  parentSignedIn,
  currentId,
}: {
  kids: Kid[];
  parentName: string;
  hasParentPin: boolean;
  parentSignedIn: boolean;
  currentId: string | null;
}) {
  const [dialog, setDialog] = useState<Dialog>(null);
  const [pin, setPin] = useState("");
  const [pin2, setPin2] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const open = (d: Dialog) => {
    setPin("");
    setPin2("");
    setPassword("");
    setDialog(d);
  };

  const openParent = (next: string) => {
    if (hasParentPin) open({ kind: "parent", next });
    else if (parentSignedIn) open({ kind: "create-pin", next });
    else signOutToLogin();
  };

  async function signOutToLogin() {
    await createBrowser().auth.signOut();
    // Full page load so nothing signed-in stays in memory.
    window.location.replace("/login");
  }

  async function forgetDevice() {
    await postJson("/api/family/lock", { forget: true });
    await signOutToLogin();
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!dialog || busy) return;
    if (pin.length !== 4) return toast.error("Enter all 4 digits.");
    setBusy(true);
    try {
      if (dialog.kind === "child") {
        const r = await postJson<{ redirect?: string }>("/api/family/switch", { target: dialog.kid.id, pin });
        if (!r.ok) return void toast.error(r.data.error ?? "Could not open this profile.");
        window.location.href = r.data.redirect ?? "/dashboard/teen";
      } else if (dialog.kind === "parent") {
        const r = await postJson("/api/family/switch", { target: "parent", pin });
        if (!r.ok) return void toast.error(r.data.error ?? "Could not open the parent area.");
        window.location.href = dialog.next;
      } else {
        if (pin !== pin2) return void toast.error("The two PINs don't match.");
        const r = await postJson(
          "/api/family/pin",
          dialog.kind === "forgot-pin" ? { action: "reset", pin, password } : { action: "set", pin }
        );
        if (!r.ok) return void toast.error(r.data.error ?? "Could not save your PIN.");
        toast.success("Parent PIN saved.");
        window.location.href = dialog.next;
      }
    } finally {
      setBusy(false);
    }
  }

  const card =
    "group flex flex-col items-center gap-3 p-4 rounded-2xl hover:bg-white hover:shadow-md transition focus:outline-none focus:ring-2 focus:ring-[#f2b42c]";
  const tile = "h-24 w-24 sm:h-28 sm:w-28 rounded-2xl flex items-center justify-center text-5xl shadow-sm";

  return (
    <div className="max-w-4xl mx-auto px-6 py-14">
      <p className="text-center text-sm font-bold tracking-widest text-[#f2b42c]">DGG ACADEMY · TEEN PROGRAMME</p>
      <h1 className="mt-2 text-center text-3xl sm:text-4xl font-extrabold text-[#512d7c]">Who&apos;s learning?</h1>

      <div className="mt-10 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 justify-items-center">
        {kids.map((k) => (
          <button key={k.id} type="button" className={card} onClick={() => open({ kind: "child", kid: k })}>
            <span className={`${tile} bg-[#512d7c]/10 ${currentId === k.id ? "ring-4 ring-[#f2b42c]" : ""}`}>
              {AVATAR_EMOJI[k.avatar] ?? "🦉"}
            </span>
            <span className="font-bold text-[#512d7c]">{k.name}</span>
            {k.status === "pending" && <span className="text-xs text-amber-700">Waiting for approval</span>}
            {k.status === "suspended" && <span className="text-xs text-red-700">Paused</span>}
          </button>
        ))}

        <button type="button" className={card} onClick={() => openParent("/family/children")}>
          <span className={`${tile} bg-[#f2b42c]/30`}>👤</span>
          <span className="font-bold text-[#512d7c]">{parentName}</span>
          <span className="text-xs text-gray-600">Parent · My Children</span>
        </button>

        <button type="button" className={card} onClick={() => openParent("/family/children?add=1")}>
          <span className={`${tile} border-2 border-dashed border-[#512d7c]/40 text-[#512d7c]`}>+</span>
          <span className="font-bold text-[#512d7c]">Add child</span>
        </button>
      </div>

      {kids.length === 0 && (
        <p className="mt-8 text-center text-gray-700">
          Add your first child to get started. Each child gets a username and a 4-digit PIN.
        </p>
      )}

      <div className="mt-14 text-center">
        <button type="button" onClick={forgetDevice} className="text-sm text-gray-600 underline">
          Sign out on this device
        </button>
      </div>

      {dialog && (
        <Modal
          title={
            dialog.kind === "child"
              ? `Hi ${dialog.kid.name}! Enter your PIN`
              : dialog.kind === "parent"
              ? "Enter your parent PIN"
              : dialog.kind === "create-pin"
              ? "Create your parent PIN"
              : "Reset your parent PIN"
          }
          onClose={() => setDialog(null)}
        >
          <form onSubmit={submit} className="space-y-4">
            {dialog.kind === "create-pin" && (
              <p className="text-sm text-gray-700">
                This PIN keeps My Children (consents, payments, settings) private from your children. Don&apos;t
                use the same PIN as a child.
              </p>
            )}
            {dialog.kind === "forgot-pin" && (
              <div>
                <label htmlFor="pw" className="block text-sm font-semibold text-[#512d7c] mb-1">
                  Your account password
                </label>
                <input
                  id="pw"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl text-black"
                  autoComplete="current-password"
                  required
                />
              </div>
            )}
            <PinInput
              id="pin"
              value={pin}
              onChange={setPin}
              label={dialog.kind === "create-pin" || dialog.kind === "forgot-pin" ? "New PIN" : "PIN"}
              autoFocus={dialog.kind !== "forgot-pin"}
            />
            {(dialog.kind === "create-pin" || dialog.kind === "forgot-pin") && (
              <PinInput id="pin2" value={pin2} onChange={setPin2} label="Type it again" autoFocus={false} />
            )}
            <button
              type="submit"
              disabled={busy}
              className="w-full py-3 bg-[#f2b42c] text-black font-bold rounded-full hover:bg-[#e0a51a] disabled:opacity-60"
            >
              {busy ? "Checking..." : "Continue"}
            </button>
            {dialog.kind === "parent" && (
              <p className="text-center text-sm">
                {parentSignedIn ? (
                  <button
                    type="button"
                    className="text-[#512d7c] underline"
                    onClick={() => open({ kind: "forgot-pin", next: dialog.next })}
                  >
                    Forgot your PIN?
                  </button>
                ) : (
                  <button type="button" className="text-[#512d7c] underline" onClick={signOutToLogin}>
                    Forgot your PIN? Sign in with your password
                  </button>
                )}
              </p>
            )}
            {dialog.kind === "child" && (
              <p className="text-center text-xs text-gray-600">Forgot your PIN? Ask your parent to reset it.</p>
            )}
          </form>
        </Modal>
      )}
    </div>
  );
}
