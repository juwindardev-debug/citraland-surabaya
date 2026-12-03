"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { addLeadNoteAction } from "@/lib/actions/crm";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";

export function LeadNoteForm({ leadId }: { leadId: string }) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [pending, start] = useTransition();

  return (
    <div className="space-y-2">
      <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Tambah catatan tindak lanjut…" aria-label="Catatan" />
      <Button
        size="sm"
        disabled={pending || !note.trim()}
        onClick={() =>
          start(async () => {
            const res = await addLeadNoteAction(leadId, note);
            if (res?.error) toast.error(res.error);
            else {
              toast.success(res?.success ?? "Ditambahkan");
              setNote("");
            }
            router.refresh();
          })
        }
      >
        Simpan catatan
      </Button>
    </div>
  );
}
