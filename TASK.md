# Task: the list buttons must work while a record is open

Edit `panel.js`, only between the marker lines (`// <r00>` ... `// </r00>`, and r01 to r04), and add `test/lists.test.js`.
Change nothing else.

## The fault
Open a stored record from a list. Then press **Logged records**. Nothing happens: the form stays, no list appears.
The same happens with an open frame record and the buttons **New terms**, **Logged terms** and **Logged frame records**.
The cause: the look-up effect sees that a record is open and sets the tab back to the form.

## What it must do
1. While a stored record is open (`openId` is set), each of the four buttons shows its own screen, and that screen stays,
   also when the records are read again.
2. The press closes the open record, exactly as the **Create new** button does: the form is empty, no record is open, the message
   and the attached file are gone. Edits that were not saved are dropped. Nothing is saved.
3. This holds for normal, inner and frame records, and also when the form shows a refused save.
4. The record can then be opened again from the list, and the form shows it as it is stored now, without the old message.
5. While no stored record is open, the four buttons do just what they do now: a new form that is partly filled in keeps its fields, its
   message and its file.
6. **Logged terms** still clears the terms message in every case.
7. All other buttons, the look-up effect, `loadRecord`, `resetForm` and the texts stay as they are.

## Region notes
- r01 to r04 each hold one `onClick:` line of a button. Keep them as `onClick: <expression>,`.
- r00 is empty. It is for a helper function, if you want one. It may stay empty.
- Use only names listed in `CONTRACT.md`, so the regions can be put back in the full screen.

## Success
`npm test` passes: the given tests unchanged, and your `test/lists.test.js`, which covers points 1 to 6 and fails on `panel.js` as it was given.
