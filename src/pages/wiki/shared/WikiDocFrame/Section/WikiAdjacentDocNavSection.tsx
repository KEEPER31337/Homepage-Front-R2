import React from 'react';
import { Link } from 'react-router-dom';
import { Button, Stack, Typography } from '@mui/material';
import { VscChevronLeft, VscChevronRight } from 'react-icons/vsc';
import { WikiAdjacentDocument } from '@api/wikiDto';

interface WikiAdjacentDocNavSectionProps {
  previousDoc: WikiAdjacentDocument | null;
  nextDoc: WikiAdjacentDocument | null;
}

const WikiAdjacentDocNavSection = ({ previousDoc, nextDoc }: WikiAdjacentDocNavSectionProps) => {
  if (!previousDoc && !nextDoc) return null;

  return (
    <section className="grid grid-cols-1 gap-1 sm:grid-cols-2">
      {previousDoc && (
        <Button
          component={Link}
          to={`/wiki/view/${previousDoc.docId}`}
          className="w-full !justify-start !bg-mainBlack/30 hover:!bg-mainBlack/70 sm:h-24 sm:max-w-96 sm:!px-10"
          startIcon={<VscChevronLeft />}
        >
          <Stack sx={{ textAlign: 'left' }} className="min-w-0">
            <Typography sx={{ fontWeight: 'semibold' }} variant="small">
              이전 문서
            </Typography>
            <Typography sx={{ fontWeight: 'semibold', color: 'white' }} className="truncate normal-case">
              {previousDoc.title}
            </Typography>
          </Stack>
        </Button>
      )}
      {nextDoc && (
        <Button
          component={Link}
          to={`/wiki/view/${nextDoc.docId}`}
          className="w-full !justify-end !bg-mainBlack/30 hover:!bg-mainBlack/70 sm:col-start-2 sm:h-24 sm:max-w-96 sm:justify-self-end sm:!px-10"
          endIcon={<VscChevronRight />}
        >
          <Stack sx={{ textAlign: 'right' }} className="min-w-0">
            <Typography sx={{ fontWeight: 'semibold' }} variant="small">
              다음 문서
            </Typography>
            <Typography sx={{ fontWeight: 'semibold', color: 'white' }} className="truncate normal-case">
              {nextDoc.title}
            </Typography>
          </Stack>
        </Button>
      )}
    </section>
  );
};

export default WikiAdjacentDocNavSection;
