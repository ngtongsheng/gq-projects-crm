"use client";

import { Plus, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { m2ToSqft, sqftToM2 } from "@/lib/domain/area";
import { DO_PRODUCTS } from "@/lib/domain/delivery-order";
import { keysAreaByHand, totalAreaM2 } from "@/lib/domain/mof-totals";
import { isUnijoy, UNIJOY } from "@/lib/domain/unijoy";
import { formatQuantity } from "@/lib/format/quantity";
import { LineUnit, LineUnitLabel, type StockType } from "./schemas";

/** A product line as typed; `id` is blank until the line is saved. */
export type LineDraft = {
  id: string;
  product: string;
  productCode: string;
  stockType: StockType;
  supplier: string;
  qty: string;
  unit: LineUnit;
  areaM2: string;
};

type Row = LineDraft & { key: number };

/**
 * The same columns for the heading and every line: item no., product, SKU, qty, unit, Unijoy, remove.
 * Only a wide screen has room for one line; a narrower one puts qty, unit and Unijoy on a second line.
 */
const LINE_COLUMNS =
  "xl:grid-cols-[2rem_minmax(0,1fr)_minmax(0,1fr)_6rem_6rem_7rem_2.25rem]";

/** A new line counts as an indent; the form has no stock type box, so only saved lines differ. */
export const blankLine = (): LineDraft => ({
  id: "",
  product: "Carpet Tile",
  productCode: "",
  stockType: "indent",
  supplier: "",
  qty: "",
  unit: "m2",
  areaM2: "",
});

/** The list, plus a saved line's own text when it was keyed before there was a list. */
const productTypes = (current: string): readonly string[] =>
  (DO_PRODUCTS as readonly string[]).includes(current)
    ? DO_PRODUCTS
    : [current, ...DO_PRODUCTS];

const number = (text: string) => {
  const value = Number(text.replace(/,/g, ""));
  return Number.isFinite(value) && value > 0 ? value : 0;
};

const measured = (row: LineDraft) => ({
  qty: number(row.qty),
  unit: row.unit,
  areaM2: number(row.areaM2),
});

/** What the line comes to in the other unit, so sqft and m² can both be read. */
function otherUnit(row: LineDraft): string {
  const qty = number(row.qty);
  if (row.unit === "m2") return `= ${formatQuantity(m2ToSqft(qty))} sqft`;
  if (row.unit === "sqft") return `= ${formatQuantity(sqftToM2(qty))} m²`;
  if (row.unit === "ls") return "";
  return `= ${formatQuantity(m2ToSqft(number(row.areaM2)))} sqft`;
}

/** Product lines of an MOF, one line each. Posts the rows as JSON in a hidden `lines` field. */
export function MofLinesEditor({
  initialLines,
  disabled,
}: {
  initialLines: LineDraft[];
  disabled: boolean;
}) {
  const nextKey = useRef(0);
  const withKey = (line: LineDraft): Row => {
    nextKey.current += 1;
    return { ...line, key: nextKey.current };
  };
  const [rows, setRows] = useState<Row[]>(() =>
    (initialLines.length > 0 ? initialLines : [blankLine()]).map(withKey),
  );

  const change = (key: number, patch: Partial<LineDraft>) =>
    setRows((current) =>
      current.map((row) => (row.key === key ? { ...row, ...patch } : row)),
    );

  const totalM2 = totalAreaM2(rows.map(measured));
  const posted = rows.map(({ key: _key, ...line }) => line);

  return (
    <div className="flex flex-col gap-3">
      <input type="hidden" name="lines" value={JSON.stringify(posted)} />
      <div
        className={`hidden gap-2 px-3 text-xs text-muted-foreground xl:grid ${LINE_COLUMNS}`}
      >
        <span>No.</span>
        <span>Product</span>
        <span>SKU</span>
        <span>Qty</span>
        <span>Unit</span>
        <span>Supplier</span>
        <span />
      </div>
      {rows.map((row, index) => {
        const keyedArea = keysAreaByHand(row.unit);
        const id = (field: string) => `line-${row.key}-${field}`;
        const fromUnijoy = isUnijoy(row.supplier);
        return (
          <div
            key={row.key}
            className="flex flex-col gap-2 rounded-lg border bg-sunk p-3"
          >
            <div
              className={`grid grid-cols-[2rem_minmax(0,1fr)_minmax(0,1fr)] items-center gap-2 ${LINE_COLUMNS}`}
            >
              <span className="font-mono text-sm tabular-nums">
                {index + 1})
              </span>
              <Select
                value={row.product}
                onValueChange={(product) => change(row.key, { product })}
              >
                <SelectTrigger
                  id={id("product")}
                  aria-label="Product type"
                  className="w-full"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {productTypes(row.product).map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                id={id("productCode")}
                aria-label="Product code"
                value={row.productCode}
                onChange={(event) =>
                  change(row.key, { productCode: event.target.value })
                }
                placeholder="e.g. C5-205-300"
                maxLength={40}
              />
              <div className="col-span-3 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.2fr)_2.25rem] items-center gap-2 pl-10 xl:contents">
                <Input
                  id={id("qty")}
                  aria-label="Qty"
                  value={row.qty}
                  onChange={(event) =>
                    change(row.key, { qty: event.target.value })
                  }
                  inputMode="decimal"
                  className="font-mono tabular-nums"
                  placeholder="0"
                />
                <Select
                  value={row.unit}
                  onValueChange={(value) =>
                    change(row.key, { unit: LineUnit.parse(value) })
                  }
                >
                  <SelectTrigger
                    id={id("unit")}
                    aria-label="Unit"
                    className="w-full"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {LineUnit.options.map((unit) => (
                      <SelectItem key={unit} value={unit}>
                        {LineUnitLabel[unit]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  type="button"
                  variant={fromUnijoy ? "default" : "outline"}
                  aria-pressed={fromUnijoy}
                  onClick={() =>
                    change(row.key, { supplier: fromUnijoy ? "" : UNIJOY })
                  }
                >
                  {fromUnijoy ? "Unijoy" : "Not Unijoy"}
                </Button>
                {rows.length > 1 && !disabled ? (
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    onClick={() =>
                      setRows((current) =>
                        current.filter((other) => other.key !== row.key),
                      )
                    }
                    aria-label={`Remove line ${index + 1}`}
                  >
                    <Trash2 />
                  </Button>
                ) : (
                  <span />
                )}
              </div>
            </div>
            <div className="flex flex-wrap items-end gap-3 pl-10">
              {keyedArea && (
                <Field className="w-40">
                  <FieldLabel htmlFor={id("areaM2")}>Area (m²)</FieldLabel>
                  <Input
                    id={id("areaM2")}
                    value={row.areaM2}
                    onChange={(event) =>
                      change(row.key, { areaM2: event.target.value })
                    }
                    inputMode="decimal"
                    className="font-mono tabular-nums"
                    placeholder="0"
                  />
                </Field>
              )}
              <p className="font-mono text-sm text-muted-foreground tabular-nums">
                {otherUnit(row)}
              </p>
            </div>
          </div>
        );
      })}
      <div className="flex flex-wrap items-center gap-3">
        {!disabled && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() =>
              setRows((current) => [...current, withKey(blankLine())])
            }
          >
            <Plus data-icon="inline-start" />
            Add product line
          </Button>
        )}
        <span className="font-mono text-sm text-muted-foreground tabular-nums">
          {rows.length} {rows.length === 1 ? "line" : "lines"} ·{" "}
          {formatQuantity(totalM2)} m² ({formatQuantity(m2ToSqft(totalM2))}{" "}
          sqft)
        </span>
      </div>
    </div>
  );
}
