'use client';

import { useState } from 'react';
import { ActionForm, Submit, TextArea } from '@/components/form';
import type { MessageKey } from '@/lib/i18n/messages';
import { rate } from './actions';

const GOOD: MessageKey[] = ['tag.on_time', 'tag.polite', 'tag.careful'];
const BAD: MessageKey[] = ['tag.late', 'tag.rude', 'tag.damaged', 'tag.hard_to_reach'];

export function RatingForm({
  code,
  texts,
}: {
  code: string;
  texts: Partial<Record<MessageKey, string>>;
}) {
  const [stars, setStars] = useState(0);
  return (
    <ActionForm action={rate.bind(null, code)} done={texts.rate_thanks}>
      <fieldset className="row plain">
        <legend className="label">{texts.rate_title}</legend>
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className="star">
            <input
              type="radio"
              name="stars"
              value={n}
              required
              checked={stars === n}
              onChange={() => setStars(n)}
            />
            <span aria-hidden>{n <= stars ? '★' : '☆'}</span>
            <span className="hidden">{n}</span>
          </label>
        ))}
      </fieldset>
      {stars > 0 && (
        <>
          <div className="row">
            {(stars >= 4 ? GOOD : BAD).map((key) => (
              <label className="check" key={key}>
                <input type="checkbox" name="tags" value={key.slice(4)} />
                {texts[key]}
              </label>
            ))}
          </div>
          <TextArea
            name="comment"
            label={texts.rate_comment ?? ''}
            textarea={{ maxLength: 500, rows: 3 }}
          />
          <Submit>{texts.rate_send}</Submit>
        </>
      )}
    </ActionForm>
  );
}
