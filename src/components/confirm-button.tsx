'use client';

import { useCallback, useRef, type ReactNode } from 'react';
import { ActionForm, Submit, type FormAction } from './form';

/** A button that opens a dialog with a form in it. */
export function DialogForm(props: {
  open: ReactNode;
  title: string;
  action: FormAction;
  submit: string;
  danger?: boolean;
  small?: boolean;
  quiet?: boolean;
  /** Keep the dialog open to show a secret. */
  stayOpen?: boolean;
  children?: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useCallback(() => dialog.current?.close(), []);
  const look = ['button', props.danger && 'danger', props.quiet && 'quiet', props.small && 'small'];
  return (
    <>
      <button
        type="button"
        className={look.filter(Boolean).join(' ')}
        onClick={() => dialog.current?.showModal()}
      >
        {props.open}
      </button>
      <dialog ref={dialog}>
        <h2>{props.title}</h2>
        <ActionForm action={props.action} resetOnDone onDone={props.stayOpen ? undefined : close}>
          {props.children}
          <div className="row">
            <Submit danger={props.danger}>{props.submit}</Submit>
            <button type="button" className="button quiet" onClick={close}>
              Close
            </button>
          </div>
        </ActionForm>
      </dialog>
    </>
  );
}
