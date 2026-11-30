"use client";

import { DEMO_ACCOUNTS, type DemoAccount } from "@/lib/constants/demo-accounts";

interface DemoAccountPickerProps {
  onSelect: (account: DemoAccount) => void;
  selectedEmail?: string;
}

export function DemoAccountPicker({ onSelect, selectedEmail }: DemoAccountPickerProps) {
  return (
    <div className="border-t border-dashed border-border pt-5">
      <div className="space-y-3 rounded-2xl bg-muted p-4">
        <div className="space-y-1">
          <p className="text-xs font-bold text-foreground">
            Mode Penjurian &amp; Uji Coba — Isi Otomatis Akun Demo
          </p>
          <p className="text-xs font-medium text-muted-foreground">
            Pilih salah satu peran di bawah untuk mengisi email dan kata sandi uji coba secara
            otomatis:
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {DEMO_ACCOUNTS.map((account) => {
            const isSelected = selectedEmail === account.email;

            return (
              <button
                key={account.id}
                type="button"
                onClick={() => onSelect(account)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  isSelected
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-card text-foreground hover:border-foreground hover:bg-background"
                }`}
              >
                {account.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
