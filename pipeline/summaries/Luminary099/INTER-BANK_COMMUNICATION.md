---
title: Inter-Bank Communication
category: system
icon: exchange
body: wormhole
status: draft
summary: Helpers that let code in one memory bank reach code in another. An instruction can only address a small part of memory, so distant calls pass through here.
---
## BANKCALL
(call a routine in another bank; its address follows the call)
read the address from the caller's next line
switch to that bank and run the routine
switch back and return just after the address

## SWCALL
same as BANKCALL, but the address is already in the accumulator

## SWRETURN
restore the caller's bank
return with the routine's results untouched

## POSTJUMP
(one-way jump to another bank)
read the address from the caller's next line
switch to that bank and go there

## BANKJUMP
same as POSTJUMP, but the address is already in the accumulator

## MAKECADR
return the full address of whoever used BANKCALL

## SUPDACAL
read one word of data from any bank, then switch back

## IBNKCALL
same as BANKCALL, but safe to use inside an interrupt

## USPRCADR
run interpretive math code in another bank, then return

## SUPERSW
switch between groups of the highest memory banks
