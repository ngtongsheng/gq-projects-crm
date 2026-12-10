"use client";

import { useState } from "react";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { timeChoices } from "./activity-time";

/**
 * Date and time of an activity, submitted as one `startsAt` value. The time is a list because
 * phone time pickers ignore a native input's 15-minute step.
 */
export function StartsAtField({ defaultValue }: { defaultValue: string }) {
  const [defaultDate = "", defaultTime = ""] = defaultValue.split("T");
  const [date, setDate] = useState(defaultDate);
  const [time, setTime] = useState(defaultTime);

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <input type="hidden" name="startsAt" value={`${date}T${time}`} />
      <Field>
        <FieldLabel htmlFor="startsOn">Date</FieldLabel>
        <Input
          id="startsOn"
          type="date"
          value={date}
          onChange={(event) => setDate(event.target.value)}
          required
        />
      </Field>
      <Field>
        <FieldLabel htmlFor="startsTime">Time</FieldLabel>
        <Select value={time} onValueChange={setTime}>
          <SelectTrigger id="startsTime">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {timeChoices(defaultTime).map((choice) => (
              <SelectItem key={choice} value={choice}>
                {choice}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
    </div>
  );
}
