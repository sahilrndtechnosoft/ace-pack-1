'use client';

import React, { useCallback, useState } from 'react';
import { InquiryModal } from '@/components/ui/InquiryModal';

/** A button that opens the enquiry popup in place, for server-rendered pages. */
export function InquiryButton({
  sourcePage,
  className,
  children,
  title,
}: {
  sourcePage: string;
  className?: string;
  children: React.ReactNode;
  title?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const close = useCallback(() => setIsOpen(false), []);
  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)} className={className}>
        {children}
      </button>
      <InquiryModal isOpen={isOpen} onClose={close} title={title} sourcePage={sourcePage} />
    </>
  );
}
