"use client";

import { useMemo, useState } from "react";

// Adult-only gate (blueprint C2). A toddler can't solve two-digit addition, so
// this keeps settings/accounts/purchases out of little hands. Not a security
// boundary — just an age gate, per app-store kids policies.
export function ParentGate({
  onPass,
  onCancel,
}: {
  onPass: () => void;
  onCancel: () => void;
}) {
  const problem = useMemo(() => {
    const a = 11 + Math.floor(Math.random() * 78); // 11..88
    const b = 11 + Math.floor(Math.random() * 78);
    return { a, b, answer: a + b };
  }, []);
  const [value, setValue] = useState("");
  const [wrong, setWrong] = useState(false);

  const submit = () => {
    if (Number(value) === problem.answer) onPass();
    else {
      setWrong(true);
      setValue("");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-6">
      <div className="w-full max-w-sm rounded-toddler bg-white p-7 shadow-xl">
        <h2 className="text-xl font-bold text-slate-800">Grown-ups only</h2>
        <p className="mt-1 text-sm text-slate-500">
          Please solve this to continue.
        </p>
        <p className="mt-5 text-center text-3xl font-bold tracking-wide">
          {problem.a} + {problem.b} = ?
        </p>
        <input
          inputMode="numeric"
          autoFocus
          value={value}
          onChange={(e) => {
            setWrong(false);
            setValue(e.target.value.replace(/\D/g, ""));
          }}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          className={`mt-4 w-full rounded-xl border-2 p-3 text-center text-2xl outline-none ${
            wrong ? "border-tanara-berry" : "border-slate-200 focus:border-tanara-blue"
          }`}
          placeholder="?"
          aria-label="Answer"
        />
        {wrong && <p className="mt-2 text-center text-sm text-tanara-berry">Try again.</p>}
        <div className="mt-6 flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 rounded-xl bg-slate-100 py-3 font-semibold text-slate-600"
          >
            Back
          </button>
          <button
            onClick={submit}
            className="flex-1 rounded-xl bg-tanara-blue py-3 font-semibold text-white"
          >
            Enter
          </button>
        </div>
      </div>
    </div>
  );
}
