import type { Meta, StoryObj } from '@storybook/react-vite'
import type { DateRange } from 'react-day-picker'
import React from 'react'
import { DateRangePicker } from '../components/date-range-picker'

const meta: Meta<typeof DateRangePicker> = {
  title: 'BYB Components/DateRangePicker',
  component: DateRangePicker,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'A field that opens two months side by side for picking a start and end date, with the range and Cancel / Apply in the footer. Use Calendar on its own for an always-visible grid.',
      },
    },
  },
  argTypes: {
    numberOfMonths: { control: { type: 'inline-radio' }, options: [1, 2] },
    disabled: { control: 'boolean' },
    placeholder: { control: 'text' },
    cancelLabel: { control: 'text' },
    applyLabel: { control: 'text' },
  },
  decorators: [
    (Story) => (
      <div className="w-72">
        <Story />
      </div>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof DateRangePicker>

const NOVEMBER: DateRange = { from: new Date(2026, 10, 1), to: new Date(2026, 10, 30) }

/** Opens on November 2026 with the whole month picked, as in the design. */
export const Default: Story = {
  args: { defaultValue: NOVEMBER, defaultOpen: true },
  decorators: [(Story) => <div className="min-h-120"><Story /></div>],
}

export const Empty: Story = { args: { placeholder: 'Select dates' } }

/** The applied range lives in your state; `onValueChange` fires on Apply. */
export const Controlled: Story = {
  render: (args) => {
    const [range, setRange] = React.useState<DateRange | undefined>(NOVEMBER)
    return (
      <div className="flex flex-col gap-2">
        <DateRangePicker {...args} value={range} onValueChange={setRange} />
        <span className="text-caption-1 text-dark-75">
          Applied: {range?.from?.toDateString() ?? '—'} → {range?.to?.toDateString() ?? '—'}
        </span>
      </div>
    )
  },
}

/** Past days can't be picked. */
export const FutureOnly: Story = {
  name: 'Future dates only',
  args: { disabledDates: { before: new Date() } },
}

export const OneMonth: Story = { name: 'One month', args: { numberOfMonths: 1 } }
export const Disabled: Story = { args: { disabled: true, defaultValue: NOVEMBER } }
export const Invalid: Story = { args: { 'aria-invalid': true } }
