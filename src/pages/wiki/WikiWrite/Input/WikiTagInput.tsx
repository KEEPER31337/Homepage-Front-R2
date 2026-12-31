import React, { useState } from 'react';
import { toast } from 'react-hot-toast';
import { Autocomplete, AutocompleteChangeDetails, AutocompleteChangeReason, TextField } from '@mui/material';
import { createFilterOptions } from '@mui/material/Autocomplete';
import { useQueryClient } from '@tanstack/react-query';
import { VscAdd } from 'react-icons/vsc';
import {
  getWikiErrorStatus,
  getWikiTags,
  useCreateWikiTagMutation,
  useGetWikiTagListQuery,
  wikiKeys,
} from '@api/wikiApi';
import { WikiTag } from '@api/wikiDto';
import { WIKI_LIMITS } from '@constants/wiki';
import Chip from '@components/Chip/Chip';

interface WikiTagOption extends WikiTag {
  documentCount?: number;
  isNew?: boolean;
}

const NEW_TAG_OPTION_ID = -1;

const WIKI_TAG_MSG = {
  duplicated: '같은 이름의 태그가 이미 있습니다. 목록에서 골라주세요.',
  createFail: '태그를 만들지 못했습니다. 잠시 후 다시 시도해주세요.',
  loadFail: '태그 목록을 불러오지 못했습니다.',
} as const;

const filterTagOptions = createFilterOptions<WikiTagOption>({ stringify: ({ name }) => name });

/* NOTE 서버는 태그 이름 중복을 대소문자와 악센트를 무시하고 판정하므로 같은 기준으로 비교합니다. */
const isSameTagName = (a: string, b: string) => a.localeCompare(b, undefined, { sensitivity: 'base' }) === 0;

interface WikiTagInputProps {
  value: WikiTag[];
  onChange: (tags: WikiTag[]) => void;
  disabled?: boolean;
}

const WikiTagInput = ({ value, onChange, disabled = false }: WikiTagInputProps) => {
  const queryClient = useQueryClient();
  const { data: tags = [], isLoading, isError } = useGetWikiTagListQuery();
  const { mutate: createWikiTag, isPending: isCreating } = useCreateWikiTagMutation();
  const [inputValue, setInputValue] = useState('');

  const isFull = value.length >= WIKI_LIMITS.TAGS_PER_DOCUMENT_MAX;

  const selectTag = ({ tagId, name }: WikiTag) => {
    if (value.some((tag) => tag.tagId === tagId)) return;
    onChange([...value, { tagId, name }]);
  };

  /* NOTE 409 응답에는 이미 있는 태그의 tagId가 없으므로 태그 목록을 다시 조회해 같은 이름의 태그를 고릅니다. */
  const selectExistingTag = (name: string) => {
    queryClient
      .fetchQuery({ queryKey: wikiKeys.tagList(), queryFn: getWikiTags, staleTime: 0 })
      .then((latestTags) => {
        const existingTag = latestTags.find((tag) => isSameTagName(tag.name, name));

        if (existingTag) selectTag(existingTag);
        else toast.error(WIKI_TAG_MSG.duplicated);
      })
      .catch(() => {
        toast.error(WIKI_TAG_MSG.duplicated);
      });
  };

  const handleChange = (
    _event: React.SyntheticEvent,
    newValue: WikiTagOption[],
    reason: AutocompleteChangeReason,
    details?: AutocompleteChangeDetails<WikiTagOption>,
  ) => {
    if (isCreating) return;

    const option = details?.option;

    if (reason === 'selectOption' && option?.isNew) {
      const { name } = option;

      createWikiTag(
        { name },
        {
          onSuccess: selectTag,
          onError: (error) => {
            const status = getWikiErrorStatus(error);

            if (status === 401) return;
            if (status === 409) {
              selectExistingTag(name);
              return;
            }
            toast.error(WIKI_TAG_MSG.createFail);
          },
        },
      );
      return;
    }

    onChange(newValue.filter(({ isNew }) => !isNew).map(({ tagId, name }) => ({ tagId, name })));
  };

  const getHelperText = () => {
    if (isError) return WIKI_TAG_MSG.loadFail;
    if (isFull) return `태그는 문서당 ${WIKI_LIMITS.TAGS_PER_DOCUMENT_MAX}개까지 지정할 수 있습니다.`;
    return '';
  };

  return (
    <Autocomplete<WikiTagOption, true, true>
      multiple
      autoHighlight
      filterSelectedOptions
      disableClearable
      inputValue={inputValue}
      onInputChange={(event, newInputValue, reason) => {
        /* NOTE 선택(value)이 바뀔 때마다 MUI가 event 없이 입력값을 비웁니다.
          새 태그를 만드는 동안 이어서 입력한 글자까지 지워지므로 이 경우는 무시합니다. */
        if (reason === 'reset' && !event) return;
        setInputValue(newInputValue);
      }}
      disabled={disabled}
      options={tags}
      value={value}
      onChange={handleChange}
      loading={isLoading}
      loadingText="태그 목록을 불러오는 중입니다."
      noOptionsText="선택할 수 있는 태그가 없습니다."
      getOptionKey={({ tagId }) => tagId}
      getOptionLabel={({ name }) => name}
      getOptionDisabled={() => isFull}
      isOptionEqualToValue={(option, tag) => option.tagId === tag.tagId}
      filterOptions={(options, state) => {
        const filtered = filterTagOptions(options, state);
        const name = state.inputValue.trim();
        const canCreate =
          name !== '' &&
          name.length <= WIKI_LIMITS.TAG_NAME_MAX &&
          !tags.some((tag) => isSameTagName(tag.name, name)) &&
          !value.some((tag) => isSameTagName(tag.name, name));

        if (canCreate) filtered.push({ tagId: NEW_TAG_OPTION_ID, name, isNew: true });

        return filtered;
      }}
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
            htmlInput: {
              ...params.slotProps.htmlInput,
              className: `${params.slotProps.htmlInput.className} !min-w-32`,
              maxLength: WIKI_LIMITS.TAG_NAME_MAX,
              'aria-label': '태그',
            },
          }}
          placeholder={value.length === 0 ? '태그를 검색하거나 새로 만들어 보세요 (선택)' : ''}
          error={isError}
          helperText={getHelperText()}
        />
      )}
      renderValue={(tagValue, getItemProps) =>
        tagValue.map((tag, index) => {
          const { key, ...tagProps } = getItemProps({ index });
          return <Chip key={key} label={tag.name} {...tagProps} />;
        })
      }
      renderOption={(props, option) => {
        const { key, ...optionProps } = props;

        return (
          <li key={key} {...optionProps}>
            {option.isNew ? (
              <span className="flex min-w-0 items-center gap-1 text-pointBlue">
                <VscAdd className="shrink-0" aria-hidden />
                <span className="min-w-0 break-all">
                  새 태그 <b>{option.name}</b> 만들기
                </span>
              </span>
            ) : (
              <>
                <span className="min-w-0 break-all">{option.name}</span>
                <span className="ml-auto shrink-0 pl-3 text-xs text-gray-400">문서 {option.documentCount ?? 0}</span>
              </>
            )}
          </li>
        );
      }}
    />
  );
};

export default WikiTagInput;
