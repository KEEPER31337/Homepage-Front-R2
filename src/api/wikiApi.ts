import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios, { AxiosError } from 'axios';
import { WIKI_LIMITS } from '@constants/wiki';
import {
  WikiDocument,
  WikiDocumentCreateRequest,
  WikiDocumentIdResponse,
  WikiDocumentListParams,
  WikiDocumentSummary,
  WikiDocumentTagsUpdateRequest,
  WikiDocumentUpdateRequest,
  WikiPage,
  WikiRevision,
  WikiRevisionListParams,
  WikiRevisionSummary,
  WikiTag,
  WikiTagCreateRequest,
  WikiTagDocumentListParams,
  WikiTagDocuments,
  WikiTagSummary,
} from './wikiDto';

const wikiKeys = {
  base: ['wiki'] as const,
  archive: () => [...wikiKeys.base, 'archive'] as const,
  docList: (params: WikiDocumentListParams) => [...wikiKeys.base, 'docs', params] as const,
  doc: (docId: number) => [...wikiKeys.base, 'doc', docId] as const,
  revisionList: (docId: number, params: WikiRevisionListParams) =>
    [...wikiKeys.doc(docId), 'revisions', params] as const,
  revision: (docId: number, revisionNo: number) => [...wikiKeys.doc(docId), 'revision', revisionNo] as const,
  tagList: () => [...wikiKeys.base, 'tags'] as const,
  tagDocList: (tagId: number, params: WikiTagDocumentListParams) => [...wikiKeys.base, 'tag', tagId, params] as const,
};

/* NOTE searchType과 search가 모두 있어야 검색되므로, 하나라도 없으면 둘 다 보내지 않습니다. */
const normalizeDocListParams = ({ searchType, search, sort, page, size }: WikiDocumentListParams) => {
  const trimmedSearch = search?.trim();
  const hasSearch = Boolean(searchType && trimmedSearch);

  return {
    searchType: hasSearch ? searchType : undefined,
    search: hasSearch ? trimmedSearch : undefined,
    sort,
    page,
    size,
  };
};

const getWikiDocs = async (params: WikiDocumentListParams) => {
  const { data } = await axios.get<WikiPage<WikiDocumentSummary>>('/wiki/docs', { params });
  return data;
};

const getWikiDoc = async (docId: number) => {
  const { data } = await axios.get<WikiDocument>(`/wiki/docs/${docId}`);
  return data;
};

const getWikiRevisions = async (docId: number, params: WikiRevisionListParams) => {
  const { data } = await axios.get<WikiPage<WikiRevisionSummary>>(`/wiki/docs/${docId}/revisions`, { params });
  return data;
};

const getWikiRevision = async (docId: number, revisionNo: number) => {
  const { data } = await axios.get<WikiRevision>(`/wiki/docs/${docId}/revisions/${revisionNo}`);
  return data;
};

const createWikiDoc = async (request: WikiDocumentCreateRequest) => {
  const { data } = await axios.post<WikiDocumentIdResponse>('/wiki/docs', request);
  return data;
};

const updateWikiDoc = async ({ docId, request }: { docId: number; request: WikiDocumentUpdateRequest }) => {
  const { data } = await axios.put<WikiDocumentIdResponse>(`/wiki/docs/${docId}`, request);
  return data;
};

const getWikiTags = async () => {
  const { data } = await axios.get<WikiTagSummary[]>('/wiki/tags');
  return data;
};

const getWikiTagDocs = async (tagId: number, params: WikiTagDocumentListParams) => {
  const { data } = await axios.get<WikiTagDocuments>(`/wiki/tags/${tagId}`, { params });
  return data;
};

const createWikiTag = async (request: WikiTagCreateRequest) => {
  const { data } = await axios.post<WikiTag>('/wiki/tags', request);
  return data;
};

const updateWikiDocTags = async ({ docId, request }: { docId: number; request: WikiDocumentTagsUpdateRequest }) => {
  const { data } = await axios.put<WikiTag[]>(`/wiki/docs/${docId}/tags`, request);
  return data;
};

/* NOTE 위키 에러 응답에는 에러 코드가 없고 message에 사용자 입력값이 그대로 담기므로, HTTP 상태 코드로만 분기합니다. */
const getWikiErrorStatus = (error: unknown) => (error as AxiosError | null)?.response?.status;

const useGetWikiDocListQuery = (params: WikiDocumentListParams) => {
  const normalizedParams = normalizeDocListParams(params);

  return useQuery<WikiPage<WikiDocumentSummary>>({
    queryKey: wikiKeys.docList(normalizedParams),
    queryFn: () => getWikiDocs(normalizedParams),
    placeholderData: keepPreviousData,
  });
};

const useGetWikiArchiveQuery = () => {
  return useQuery({
    queryKey: wikiKeys.archive(),
    queryFn: async ({ signal }) => {
      const docs: WikiDocumentSummary[] = [];

      for (let page = 0; ; page += 1) {
        signal.throwIfAborted();

        const { content, last } = await getWikiDocs({ sort: 'title', page, size: WIKI_LIMITS.PAGE_SIZE_MAX });
        docs.push(...content);

        if (last) return docs;
      }
    },
  });
};

const wikiDocOptions = (docId: number) => ({
  queryKey: wikiKeys.doc(docId),
  queryFn: () => getWikiDoc(docId),
});

const useGetWikiDocQuery = ({ docId }: { docId: number }) => useQuery(wikiDocOptions(docId));

const useGetWikiRevisionListQuery = ({ docId, page, size }: WikiRevisionListParams & { docId: number }) => {
  const params = { page, size };

  return useQuery<WikiPage<WikiRevisionSummary>>({
    queryKey: wikiKeys.revisionList(docId, params),
    queryFn: () => getWikiRevisions(docId, params),
    placeholderData: keepPreviousData,
  });
};

const useGetWikiViewQuery = ({ docId, revisionNo }: { docId: number; revisionNo?: number }) => {
  const options =
    revisionNo === undefined
      ? wikiDocOptions(docId)
      : {
          queryKey: wikiKeys.revision(docId, revisionNo),
          queryFn: () => getWikiRevision(docId, revisionNo),
        };

  return useQuery<WikiDocument | WikiRevision>({
    ...options,
    placeholderData: keepPreviousData,
  });
};

const useCreateWikiDocMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<WikiDocumentIdResponse, Error, WikiDocumentCreateRequest>({
    mutationFn: createWikiDoc,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: wikiKeys.base });
    },
  });
};

const useUpdateWikiDocMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<WikiDocumentIdResponse, Error, { docId: number; request: WikiDocumentUpdateRequest }>({
    mutationFn: updateWikiDoc,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: wikiKeys.base });
    },
  });
};

const useGetWikiTagListQuery = ({ enabled = true }: { enabled?: boolean } = {}) => {
  return useQuery<WikiTagSummary[]>({
    queryKey: wikiKeys.tagList(),
    queryFn: getWikiTags,
    enabled,
  });
};

const useGetWikiTagDocListQuery = ({ tagId, sort, page, size }: WikiTagDocumentListParams & { tagId: number }) => {
  const params = { sort, page, size };

  return useQuery<WikiTagDocuments>({
    queryKey: wikiKeys.tagDocList(tagId, params),
    queryFn: () => getWikiTagDocs(tagId, params),
    placeholderData: keepPreviousData,
  });
};

/* NOTE 태그를 만들기만 하고 문서에 붙이지는 않습니다. 문서에 붙이려면 응답의 tagId로 useUpdateWikiDocTagsMutation을 호출해야 합니다. */
const useCreateWikiTagMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<WikiTag, Error, WikiTagCreateRequest>({
    mutationFn: createWikiTag,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: wikiKeys.tagList() });
    },
  });
};

/* NOTE 문서의 태그 전체를 교체합니다. 리비전이 생기지 않아 문서의 revisionNo(baseRevisionNo)는 그대로입니다. */
const useUpdateWikiDocTagsMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<WikiTag[], Error, { docId: number; request: WikiDocumentTagsUpdateRequest }>({
    mutationFn: updateWikiDocTags,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: wikiKeys.base });
    },
  });
};

export {
  getWikiDoc,
  getWikiErrorStatus,
  getWikiTags,
  useCreateWikiDocMutation,
  useCreateWikiTagMutation,
  useGetWikiArchiveQuery,
  useGetWikiDocListQuery,
  useGetWikiDocQuery,
  useGetWikiRevisionListQuery,
  useGetWikiViewQuery,
  useGetWikiTagDocListQuery,
  useGetWikiTagListQuery,
  useUpdateWikiDocMutation,
  useUpdateWikiDocTagsMutation,
  wikiKeys,
};
