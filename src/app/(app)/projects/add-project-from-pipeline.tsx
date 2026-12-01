"use client";

import { FolderPlus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ProjectCustomer } from "./project-customer-data";
import { ProjectForm } from "./project-form";

type AddProjectFromPipelineProps = {
  customers: ProjectCustomer[];
  team: { id: string; name: string }[];
  canChoosePic: boolean;
  me: { id: string; name: string };
};

/** Add project on the Projects page: pick the customer, then the same form as on their page. */
export function AddProjectFromPipeline({
  customers,
  team,
  canChoosePic,
  me,
}: AddProjectFromPipelineProps) {
  const [open, setOpen] = useState(false);
  const [customerId, setCustomerId] = useState("");
  const customer = customers.find((option) => option.id === customerId);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setCustomerId("");
      }}
    >
      <DialogTrigger asChild>
        <Button>
          <FolderPlus data-icon="inline-start" />
          Add project
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add project</DialogTitle>
          <DialogDescription>
            Pick the customer, then key in the project.
          </DialogDescription>
        </DialogHeader>
        <Field>
          <FieldLabel htmlFor="projectCustomer">Customer</FieldLabel>
          <Select value={customerId} onValueChange={setCustomerId}>
            <SelectTrigger id="projectCustomer">
              <SelectValue placeholder="Choose the customer" />
            </SelectTrigger>
            <SelectContent>
              {customers.map((option) => (
                <SelectItem key={option.id} value={option.id}>
                  {option.companyName} · {option.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldDescription>
            Not listed?{" "}
            <Link href="/customers" className="underline">
              Add the customer first
            </Link>
            .
          </FieldDescription>
        </Field>
        {customer && (
          <ProjectForm
            key={customer.id}
            contactId={customer.id}
            customerName={customer.name}
            team={team}
            canChoosePic={canChoosePic}
            me={me}
            customerCommission={customer.commission}
            onSaved={() => {
              setOpen(false);
              setCustomerId("");
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
