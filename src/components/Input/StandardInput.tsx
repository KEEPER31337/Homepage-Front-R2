import React, { forwardRef } from 'react';
import { StandardTextFieldProps, TextField, InputAdornment } from '@mui/material';

interface StandardInputProps extends StandardTextFieldProps {
  value: string;
  onChange?: React.ChangeEventHandler<HTMLInputElement>;
  endAdornment?: React.ReactNode;
  readOnly?: boolean;
  hasBackground?: boolean;
}

const StandardInput = forwardRef(
  (
    {
      value,
      onChange,
      error,
      endAdornment,
      readOnly,
      hasBackground = false,
      ...standardTextFieldProps
    }: StandardInputProps,
    ref?: React.ForwardedRef<HTMLDivElement>,
  ) => {
    return (
      <TextField
        {...standardTextFieldProps}
        ref={ref}
        slotProps={{
          ...standardTextFieldProps.slotProps,
          input: {
            className: `${error ? '' : 'before:!border-pointBlue'} ${hasBackground ? 'bg-subGray/5 h-12' : ''}`,
            endAdornment: endAdornment && (
              <InputAdornment position="end" sx={{ p: 1 }}>
                {endAdornment}
              </InputAdornment>
            ),
            readOnly,
          },
        }}
        value={value}
        onChange={onChange}
        error={error}
        variant="standard"
        sx={hasBackground ? { '.MuiFormLabel-root[data-shrink=false]': { top: 8 } } : undefined}
      />
    );
  },
);

export default StandardInput;
