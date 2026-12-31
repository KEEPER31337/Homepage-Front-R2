import React from 'react';
import { Autocomplete, TextField } from '@mui/material';
import Chip from '@components/Chip/Chip';

interface AutoCompleteItem {
  value: unknown;
  label: string;
  fixed?: boolean;
  group?: string;
}

export type SingleAutoCompleteValue = AutoCompleteItem | null;
export type MultiAutoCompleteValue = Array<AutoCompleteItem>;

type MultiOnChangeFuncType = (value: MultiAutoCompleteValue) => void;
type SingleOnChangeFuncType = (value: SingleAutoCompleteValue) => void;

interface AutoCompleteProps<Multiple> {
  items?: Array<AutoCompleteItem>;
  value: Multiple extends true ? MultiAutoCompleteValue : SingleAutoCompleteValue;
  multiple?: Multiple;
  onChange?: Multiple extends true ? MultiOnChangeFuncType : SingleOnChangeFuncType;
  grouped?: boolean;
  placeholder?: string;
  className?: string;
}

const AutoComplete = <Multiple extends boolean | undefined = false>({
  items = [],
  value,
  onChange = () => {
    return null;
  },
  multiple = false,
  grouped = false,
  placeholder = '',
  className = '',
}: AutoCompleteProps<Multiple>) => {
  const singleSuperOnChange = (v: SingleAutoCompleteValue) => (onChange as SingleOnChangeFuncType)(v);
  const multiSuperOnChange = (v: MultiAutoCompleteValue) => {
    const fixed = items.filter((item) => item.fixed);
    const nonFixed = v.filter((item) => !item?.fixed);
    (onChange as MultiOnChangeFuncType)([...fixed, ...nonFixed]);
  };

  return (
    <Autocomplete
      className={className}
      options={items}
      value={value}
      onChange={(e, v) =>
        multiple ? multiSuperOnChange(v as MultiAutoCompleteValue) : singleSuperOnChange(v as SingleAutoCompleteValue)
      }
      getOptionKey={(option) => String(option.value)}
      isOptionEqualToValue={(option, v) => option.value === v.value}
      multiple={multiple}
      groupBy={(option) => (grouped ? option.group || 'etc' : '')}
      renderInput={(params) => (
        <TextField
          {...params}
          variant="standard"
          slotProps={{
            ...params.slotProps,
            input: {
              ...params.slotProps.input,
              className: `before:!border-pointBlue pr-1 ${params.slotProps.input.className}`,
            },
          }}
          placeholder={placeholder}
        />
      )}
      renderValue={
        multiple
          ? (tagValue, getItemProps) =>
              (Array.isArray(tagValue) ? tagValue : []).map((option, index) => {
                const { key: _tagKey, ...tagProps } = { key: index, ...getItemProps({ index }) };
                return <Chip key={String(option.value)} label={option.label} {...tagProps} disabled={option?.fixed} />;
              })
          : undefined
      }
      renderOption={(props, option) => {
        const { key, ...optionProps } = props;
        return (
          <li key={key} {...optionProps}>
            {option.label}
            {option?.fixed && <span className="text-xs text-gray-400"> (기본값)</span>}
          </li>
        );
      }}
    />
  );
};

export default AutoComplete;
