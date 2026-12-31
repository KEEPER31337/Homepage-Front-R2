import React, { forwardRef } from 'react';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterLuxon } from '@mui/x-date-pickers/AdapterLuxon';
import { DateTime } from 'luxon';

interface StandardDatePickerProps {
  value: DateTime | null;
  onChange: (value: DateTime | null) => void;
  label?: React.ReactNode;
  hasBackground?: boolean;
  error?: boolean;
  helperText?: string;
}

const StandardDatePicker = forwardRef(
  (
    { value, onChange, label, hasBackground, error, helperText }: StandardDatePickerProps,
    ref?: React.ForwardedRef<HTMLDivElement>,
  ) => {
    return (
      <LocalizationProvider dateAdapter={AdapterLuxon}>
        <DatePicker
          ref={ref}
          label={label}
          format="yyyy.MM.dd"
          value={value}
          onChange={onChange}
          slotProps={{
            openPickerButton: { size: 'small', color: 'primary' },
            textField: {
              variant: 'standard',
              error,
              helperText,
              sx: {
                minWidth: 'min(100%, 16.25rem)',
                '& .MuiFormLabel-root[data-shrink=false]': hasBackground ? { top: 8 } : undefined,
              },
            },
          }}
        />
      </LocalizationProvider>
    );
  },
);
export default StandardDatePicker;
