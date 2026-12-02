"use client";

import * as React from "react";
import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { ChevronDown } from "lucide-react";

export function Accordion({ items }: { items: { id: string; question: string; answer: string }[] }) {
  return (
    <AccordionPrimitive.Root type="single" collapsible className="w-full">
      {items.map((it) => (
        <AccordionPrimitive.Item key={it.id} value={it.id} className="border-b border-border">
          <AccordionPrimitive.Header>
            <AccordionPrimitive.Trigger className="group flex w-full items-center justify-between gap-4 py-4 text-left text-sm font-medium text-fg hover:text-accent-text">
              {it.question}
              <ChevronDown className="h-4 w-4 shrink-0 text-muted transition-transform group-data-[state=open]:rotate-180" aria-hidden />
            </AccordionPrimitive.Trigger>
          </AccordionPrimitive.Header>
          <AccordionPrimitive.Content className="overflow-hidden text-sm text-muted data-[state=closed]:animate-none">
            <div className="pb-4 pr-8">{it.answer}</div>
          </AccordionPrimitive.Content>
        </AccordionPrimitive.Item>
      ))}
    </AccordionPrimitive.Root>
  );
}
