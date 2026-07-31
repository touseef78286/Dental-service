'use client';

import * as React from 'react';
import { Button } from '@components/ui/button';
import { Modal } from '@components/ui/modal';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
  children?: React.ReactNode;
}

export function Dialog({
  open,
  onClose,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
  children,
}: DialogProps) {
  return (
    <Modal open={open} onClose={onClose} title={title} description={description} size="sm">
      {children}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
        <Button
          variant="secondary"
          onClick={() => {
            onCancel?.();
            onClose();
          }}
        >
          {cancelLabel}
        </Button>
        <Button
          onClick={() => {
            onConfirm?.();
          }}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
