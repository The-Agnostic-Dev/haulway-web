'use client';

import {
  createContext,
  useActionState,
  useContext,
  useEffect,
  useId,
  useRef,
  type ComponentProps,
  type ReactNode,
} from 'react';
import { useFormStatus } from 'react-dom';
import type { FormState } from '@/lib/form';

const State = createContext<FormState>({});

export type FormAction = (state: FormState, form: FormData) => Promise<FormState>;

export function ActionForm(props: {
  action: FormAction;
  children: ReactNode;
  done?: string;
  resetOnDone?: boolean;
  onDone?: () => void;
  className?: string;
}) {
  const [state, action] = useActionState(props.action, {});
  const form = useRef<HTMLFormElement>(null);
  const { onDone, resetOnDone } = props;
  useEffect(() => {
    if (!state.ok) return;
    if (resetOnDone) form.current?.reset();
    onDone?.();
  }, [state, onDone, resetOnDone]);
  return (
    <State value={state}>
      <form ref={form} action={action} className={props.className ?? 'form'}>
        {state.message && (
          <div className="notice bad" role="alert">
            {state.message}
          </div>
        )}
        {state.ok && props.done && (
          <div className="notice good" role="status">
            {props.done}
          </div>
        )}
        {state.secret && (
          <div className="notice warn">
            Copy this now. We will not show it again.
            <br />
            <code>{state.secret}</code>
          </div>
        )}
        {props.children}
      </form>
    </State>
  );
}

export function Field(props: {
  name: string;
  label: string;
  hint?: ReactNode;
  /** The name the API uses when it differs, for its error messages. */
  errorName?: string;
  children?: ReactNode;
  input?: ComponentProps<'input'>;
}) {
  const state = useContext(State);
  const id = useId();
  const error = state.errors?.[props.errorName ?? props.name];
  return (
    <div className="field">
      <label htmlFor={id}>{props.label}</label>
      <input
        id={id}
        name={props.name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || props.hint ? `${id}-note` : undefined}
        {...props.input}
      />
      <Note id={`${id}-note`} error={error} hint={props.hint} />
    </div>
  );
}

export function SelectField(props: {
  name: string;
  label: string;
  hint?: ReactNode;
  options: { value: string; text: string }[];
  select?: ComponentProps<'select'>;
}) {
  const state = useContext(State);
  const id = useId();
  const error = state.errors?.[props.name];
  return (
    <div className="field">
      <label htmlFor={id}>{props.label}</label>
      <select id={id} name={props.name} aria-invalid={error ? true : undefined} {...props.select}>
        {props.options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.text}
          </option>
        ))}
      </select>
      <Note id={`${id}-note`} error={error} hint={props.hint} />
    </div>
  );
}

export function TextArea(props: {
  name: string;
  label: string;
  hint?: ReactNode;
  textarea?: ComponentProps<'textarea'>;
}) {
  const state = useContext(State);
  const id = useId();
  const error = state.errors?.[props.name];
  return (
    <div className="field">
      <label htmlFor={id}>{props.label}</label>
      <textarea
        id={id}
        name={props.name}
        aria-invalid={error ? true : undefined}
        {...props.textarea}
      />
      <Note id={`${id}-note`} error={error} hint={props.hint} />
    </div>
  );
}

function Note({ id, error, hint }: { id: string; error?: string; hint?: ReactNode }) {
  if (error) {
    return (
      <span className="error" id={id}>
        {error}
      </span>
    );
  }
  return hint ? (
    <span className="hint" id={id}>
      {hint}
    </span>
  ) : null;
}

export function Check(props: { name: string; label: ReactNode; defaultChecked?: boolean }) {
  return (
    <label className="check">
      <input type="checkbox" name={props.name} defaultChecked={props.defaultChecked} />
      <span>{props.label}</span>
    </label>
  );
}

export function Submit(props: {
  children: ReactNode;
  quiet?: boolean;
  danger?: boolean;
  small?: boolean;
}) {
  const { pending } = useFormStatus();
  const look = [props.quiet && 'quiet', props.danger && 'danger', props.small && 'small'];
  return (
    <button className={['button', ...look].filter(Boolean).join(' ')} disabled={pending}>
      {pending ? 'One moment' : props.children}
    </button>
  );
}
