# How the web app works

## Requests

The browser only talks to this app. Pages are server components that call `haulway-api` with the token from the session cookie. Changes go through server actions. The token is never in a page or in browser code.

```
browser -> haulway-web (5128) -> haulway-api (5127)
```

`src/lib/api/client.ts` is the only place that calls the API:

- `get` and `send` return the `data` of an answer.
- `api` returns the whole answer, for lists with a next page.
- `apiResponse` returns the raw response, for files.

A 401 sends the person to `/session-ended`, which removes the cookies and asks them to sign in again. Other errors become an `ApiError` with the code and message of the API. `attempt` in `src/lib/form.ts` turns them into messages next to the fields of a form.

## Session

Two cookies, both only readable by the server:

| Cookie        | What                                                     |
| ------------- | -------------------------------------------------------- |
| `hw_session`  | The token of the API, valid as long as the API says      |
| `hw_merchant` | The shop somebody is working in, sent as `x-merchant-id` |

`src/proxy.ts` sends people without a session to the sign-in page. That is only for comfort. The API decides what somebody may see and do, and the pages hide what would be refused.

## Who sees what

| Role                       | Start page                                        |
| -------------------------- | ------------------------------------------------- |
| Shop owner, manager, staff | `/m`                                              |
| Operations, finance, admin | `/ops`                                            |
| Support                    | `/support`                                        |
| Rider                      | `/rider-app`, a page that points to the phone app |

## Money and time

- Amounts are whole numbers of the smallest unit (`_minor`), as in the API. `money` shows them and `parseMoney` reads what people type.
- Times are shown in the time of the city, never in the time of the server or the browser. Filters by day are turned into times with `startOfDay`.
- A calendar day such as `2026-12-24` has no time zone. Show it with `plainDay`.

## Booking

The form keeps a draft in the browser. A price is a quote of the API that holds for a limited time. When something changes that decides the price, the form asks for a new quote before it lets you book. Every quote gets its own idempotency key, so pressing the button twice books once.

## Fresh data

Pages are made for every request and never cached. Dispatch, tracking, bulk uploads and exports load their data again on a timer (`Refresher`), but not in a hidden tab.

## Public tracking

`/t/<code>` needs no account. It is in English, French and Swahili, by the language of the browser or `?lang=`. The map is a drawing, because map tiles cost our recipients mobile data.
