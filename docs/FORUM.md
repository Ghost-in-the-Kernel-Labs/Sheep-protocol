# The forum contract

The contract precedes the code. It is the specification the leaf module is built from and that a
mirror could be written from blind: if something here is not precise enough to implement, that is a
defect in this document, and the fix is to make it precise, not to read the code. Each invariant is
one heading, `## FOR-nn title`, numbered in sequence and never reused; code cites one as
`// Invariant: FOR-03` (or the language's comment) and `test/test_contract.py` holds the two
together in both directions: every invariant is named somewhere in the leaf module, and the code
names no invariant the document does not have.

The leaf module (`docs/modules.json`'s `leaf`) holds this contract in code: the types and the
numbers every other module imports and that imports nothing of the project's own. A threshold
lives there and nowhere else; a threshold defined elsewhere fails the check.

The words: a **listing** is a buy-side offer or an answer; a **party** is a known entity with an account; a **site**
is a place on the map; an **agreement** is what two signatures on an answer make (`docs/GLOSSARY.md`).

## FOR-01 The leaf module imports nothing of the project's own

Every other module may import it; it may import only the standard library and the stack's vendored
dependencies. Held by `test/test_modules.py` (`mayImport: []`).

## FOR-02 Every number a document reports comes from a run the repository can repeat

A number without the command that produced it does not exist. Held by the project's results check.

## FOR-03 What the kernel cannot make exact, it says first

A construct, a case or an input the kernel cannot handle is a finding (`docs/FINDINGS.md`) before
it is output, never silent output. Held by the project's findings check.

## FOR-04 A listing is made of fixed choices and numbers, and nothing else

Every field of an offer, an answer and an agreement is one of three things: a member of a list the leaf exports (a
good, a unit, a term, a state), a whole number in a range the leaf exports, or the id of a record the store holds,
itself a positive whole number. No field holds text a party typed, and no field is a string that is not a member of a
leaf list. A value with a field the leaf's type does not name is refused, not ignored. Money is a whole number of US
cents; no field is a fraction. (SH-012)

## FOR-05 The goods are sheep goods, and the leaf's list is all of them

A listing names exactly one good, from the leaf's list of goods (`src/leaf/good.ts`); a value not on that list is
refused. Adding a good is a decision, not a change to a test. (SH-011)

## FOR-06 Every listing names a known party, and nothing in it is a token or a fee

An offer names the party that posts it and an answer the party that answers, each by the id of a party the store
holds; a listing with no party, or a party the store does not hold, is refused and writes nothing. No type of the leaf
has a field for a payment to the forum, a fee or a cryptocurrency; a price is what the buyer pays the producer, in US
cents. (SH-004, SH-010)

## FOR-07 An answer is for part or all of one open offer, from a party that is not its buyer

An answer names one offer by its id and a quantity that is a positive whole number no greater than that offer's open
quantity, in the offer's unit. An offer's open quantity is its quantity less the quantities of its agreements. An
answer to an offer that is not open, or from the party that posted the offer, is refused. (SH-003)

## FOR-08 An agreement is the offer's and the answer's fields, and the forum's part ends there

An agreement is recorded when both the offer's party and the answer's party have signed the answer, and holds the
offer's fields and the answer's fields and nothing else. The forum records no money, no delivery and no judgement
about an agreement after it is made. (SH-008)

## FOR-09 What is shown is whole, open, verified, and the same to everyone

The public view takes no party as an argument, so every reader gets the same view of the same store (SH-007). It shows
every open offer with every one of its fields, its open quantity in place of its quantity, and nothing of an offer
that is filled, withdrawn or past its last day (SH-018). It shows a site only when the site is verified, and a site
loaded from a public record starts unverified (SH-019). Two calls on one store return equal views.
