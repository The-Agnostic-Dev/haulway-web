# Writing pages

- Start with a server component in `src/app`. It checks who is there with `requireMerchant` or `requireStaff`, gets its data in one `Promise.all`, and puts it together from parts.
- Only use a client component for things that react while somebody types or clicks.
- Put a server action in the `actions.ts` of its subject. Wrap the call in `attempt`, and call `revalidatePath` for the pages that show the changed data.
- Forms use `ActionForm` with `Field`, `SelectField`, `TextArea` and `Check`. The name of a field is the name the API uses. When it cannot be, set `errorName`.
- A form behind a button is a `DialogForm`. An action without a form is an `ActionButton`.
- Lists use `DataTable`, with filters in the address (`FilterForm`) and `Pager` below.
- New statuses get their words and color in `src/lib/labels.ts`, not in a page.
- Text on the tracking page goes into `src/lib/i18n/messages.ts`, in all three languages. The rest of the app is in English.
- Write short sentences that say what happens. Say "delivery", not "order", and "shop", not "merchant".
