# Contract

## Names a region of `panel.js` may use
| name | type | meaning |
|---|---|---|
| `openId` | string or null | id of the stored record open in the form; null for a new form |
| `activeTab`, `setActiveTab(t)` | `'new'`, `'list'`, `'frame'`, `'inner'` | the main tab |
| `frameTab`, `setFrameTab(t)` | `'new_frame'`, `'new_terms'`, `'terms_list'`, `'frame_list'` | the second bar, shown on the tab `'frame'` |
| `resetForm(clearMessage = true)` | function | empties the form, closes the open record, drops the file; clears the message unless `false` is given |
| `message`, `setMessage(m)` | `{type, text}` or null | the message above the form |
| `setTermsMessage(m)` | `{type, text}` or null | the message above the list of terms |

State changes made in one press are applied together, before the effects run.

## Props of `Panel`
- `records`: the stored records, `{ id, ref, party, frame?: boolean }`. Party `'Internal'` makes it an inner record. A new array arrives each time the records are read.
- `save(id, record)`: async; throws `Error(text)` when the save is refused.

Sample: `{ id: 'a1', ref: 'REF-1', party: 'Party One' }`

## `harness/page.js`
`open(records, save?)` gives a page:
- `press(label, n = 0)`: presses the n-th button with that label. Async.
- `openRecord(id)`: presses the **Resume** button of that record in the list on screen. Async.
- `type(name, value)`: fills in the field `ref` or `party`; `attach(file)`: chooses a file. Async.
- `setRecords(records)`: the records were read again. Async.
- `screen()`: `'form'`, `'list'`, `'new_terms'`, `'terms_list'` or `'frame_list'`
- `form()`: `{ openId, ref, party, file }` when the form is on screen, else null
- `message()`: the text on screen, or `''`; `labels()`: the labels of all buttons
