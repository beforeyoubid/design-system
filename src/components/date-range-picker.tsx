"use client"

import * as React from "react"
import type { DateRange, Matcher } from "react-day-picker"
import { IconCalendar } from "@tabler/icons-react"

import { cn } from "@/lib/utils"
import { formatDateDMY } from "@/lib/format-date"
import { Button } from "@/components/button"
import { Calendar } from "@/components/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/popover"

/** "01/11/2026 – 30/11/2026", or just the start while the end isn't picked yet. */
function formatRange(range: DateRange | undefined) {
  if (!range?.from) return ""
  if (!range.to) return `${formatDateDMY(range.from)} –`
  return `${formatDateDMY(range.from)} – ${formatDateDMY(range.to)}`
}

/** The trigger button's other props (`data-*`, `title`, `aria-*`…), passed straight through. */
type TriggerProps = Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "value" | "defaultValue" | "onChange" | "children" | "type"
>

interface DateRangePickerProps extends TriggerProps {
  /** The applied range (controlled). */
  value?: DateRange
  /** The applied range to start with (uncontrolled). */
  defaultValue?: DateRange
  /** Called with the new range when Apply is pressed. */
  onValueChange?: (range: DateRange | undefined) => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Field text before a range is applied. Default "Select dates". */
  placeholder?: string
  /** Footer text before any day is picked. Default "Select a start and end date". */
  emptyLabel?: string
  /** Months side by side from `md` up (stacked on a phone). Default 2. */
  numberOfMonths?: number
  /** Days that can't be picked, e.g. `{ before: new Date() }`. */
  disabledDates?: Matcher | Matcher[]
  /** Text of the cancel button. Default "Cancel". */
  cancelLabel?: React.ReactNode
  /** Text of the apply button. Default "Apply". */
  applyLabel?: React.ReactNode
}

/**
 * A field that opens a two-month calendar for picking a start and end date.
 * Picks are a draft until Apply; Cancel (or closing the panel) puts the
 * applied range back.
 */
function DateRangePicker({
  value: valueProp,
  defaultValue,
  onValueChange,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  placeholder = "Select dates",
  emptyLabel = "Select a start and end date",
  numberOfMonths = 2,
  disabledDates,
  cancelLabel = "Cancel",
  applyLabel = "Apply",
  disabled,
  className,
  "aria-label": ariaLabel,
  ...triggerProps
}: DateRangePickerProps) {
  const [valueState, setValueState] = React.useState(defaultValue)
  const value = valueProp !== undefined ? valueProp : valueState
  const [openState, setOpenState] = React.useState(defaultOpen)
  const open = openProp ?? openState
  const [draft, setDraft] = React.useState<DateRange | undefined>(value)
  const [month, setMonth] = React.useState<Date | undefined>(value?.from)
  const contentRef = React.useRef<HTMLDivElement>(null)

  const setOpen = (next: boolean) => {
    if (next) {
      // Each opening starts from the applied range.
      setDraft(value)
      setMonth(value?.from ?? new Date())
    }
    if (openProp === undefined) setOpenState(next)
    onOpenChange?.(next)
  }

  const apply = () => {
    if (valueProp === undefined) setValueState(draft)
    onValueChange?.(draft)
    setOpen(false)
  }

  const text = formatRange(value)
  const draftText = formatRange(draft)
  const complete = Boolean(draft?.from && draft?.to)

  return (
    <Popover open={open} onOpenChange={(next) => setOpen(next)}>
      <PopoverTrigger
        {...triggerProps}
        disabled={disabled}
        aria-label={ariaLabel ?? (triggerProps.id ? undefined : "Date range")}
        data-slot="date-range-picker"
        className={cn(
          "group flex h-(--_date-range-picker-height) w-full cursor-pointer items-center justify-between gap-2 rounded-(--_date-range-picker-radius) border border-(--_date-range-picker-border) bg-(--_date-range-picker) px-(--_date-range-picker-padding-x) text-start text-body-5 tabular-nums outline-none transition-all",
          "focus-visible:border-(--_date-range-picker-focus-border) focus-visible:ring-3 focus-visible:ring-(--_date-range-picker-focus-ring)",
          "data-popup-open:border-(--_date-range-picker-open-border) data-popup-open:bg-(--_date-range-picker-open) data-popup-open:ring-3 data-popup-open:ring-(--_date-range-picker-focus-ring)",
          "disabled:cursor-not-allowed disabled:bg-(--_date-range-picker-disabled) aria-invalid:border-destructive",
          className
        )}
      >
        <span
          className={cn(
            "truncate",
            text
              ? "text-(--_date-range-picker-foreground) group-data-popup-open:text-(--_date-range-picker-open-foreground)"
              : "text-(--_date-range-picker-placeholder-foreground)"
          )}
        >
          {text || placeholder}
        </span>
        <IconCalendar className="size-4 shrink-0 text-(--_date-range-picker-icon-foreground) group-data-popup-open:text-(--_date-range-picker-open-foreground)" />
      </PopoverTrigger>
      <PopoverContent
        align="start"
        sideOffset={6}
        aria-label="Choose a date range"
        initialFocus={() => {
          // The picked start day, else today, else the first day: never the month arrows.
          const root = contentRef.current
          for (const selector of ["button[data-range-start=true]", ".rdp-today button", "button[data-day]"]) {
            const day = root?.querySelector<HTMLElement>(selector)
            if (day) return day
          }
          return true
        }}
        className="w-auto max-w-(--available-width) gap-0 overflow-hidden rounded-(--_date-range-picker-content-radius) border-(--_date-range-picker-content-border) p-0 shadow-(--_date-range-picker-content-shadow)"
      >
        <div ref={contentRef} data-slot="date-range-picker-content" className="flex flex-col">
        <Calendar
          mode="range"
          numberOfMonths={numberOfMonths}
          month={month}
          onMonthChange={setMonth}
          selected={draft}
          onSelect={setDraft}
          disabled={disabledDates}
          // Square band edges, as in the design: the range runs edge to edge across each week row.
          className="p-(--_date-range-picker-content-padding) [--cell-radius:var(--_date-range-picker-content-range-radius)] md:[&_.rdp-months]:gap-(--_date-range-picker-content-gap)"
          classNames={{
            // From calendar.tsx, one size up for the wider panel.
            caption_label: "rdp-caption_label select-none text-body-4 font-semibold text-(--_calendar-caption-foreground)",
            weekday: "rdp-weekday flex-1 rounded-(--cell-radius) text-caption-1 font-normal text-(--_calendar-weekday-foreground) select-none",
            // No gap between week rows, so the band reads as one block; no corner on the cell itself,
            // so today keeps its circle.
            week: "rdp-week flex w-full",
            day: "rdp-day group/day relative aspect-square size-full p-0 text-center select-none [&:first-child[data-selected=true]_button[data-range-middle=true]]:rounded-s-(--cell-radius) [&:last-child[data-selected=true]_button[data-range-middle=true]]:rounded-e-(--cell-radius)",
          }}
        />
        <div
          data-slot="date-range-picker-footer"
          className="flex flex-wrap items-center justify-between gap-3 border-t border-(--_date-range-picker-footer-border) px-(--_date-range-picker-content-padding) py-(--_date-range-picker-footer-padding-y)"
        >
          <span
            aria-live="polite"
            className={cn(
              "text-body-4 font-medium tabular-nums",
              draftText
                ? "text-(--_date-range-picker-footer-foreground)"
                : "text-(--_date-range-picker-placeholder-foreground)"
            )}
          >
            {draftText || emptyLabel}
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              className="border-transparent bg-(--_date-range-picker-footer-cancel) text-(--_date-range-picker-footer-cancel-foreground) hover:bg-(--_date-range-picker-footer-cancel-hover) hover:text-(--_date-range-picker-footer-cancel-foreground)"
              onClick={() => setOpen(false)}
            >
              {cancelLabel}
            </Button>
            <Button variant="lime" disabled={!complete} onClick={apply}>
              {applyLabel}
            </Button>
          </div>
        </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

export { DateRangePicker }
export type { DateRangePickerProps }
