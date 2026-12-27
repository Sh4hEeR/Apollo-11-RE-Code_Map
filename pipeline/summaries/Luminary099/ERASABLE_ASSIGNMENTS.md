---
title: Erasable Memory Map
category: memory
icon: chip
body: blackhole
status: draft
summary: The map of the computer's 2,048 words of writable memory. It contains no program steps, only names for locations. Space was so short that many names share the same location at different times.
---
## A
(hardware registers: fixed addresses built into the computer)
accumulator, return address, bank selectors, clocks,
platform angles and accelerometer counters

## ITEMP1
(scratch space for interrupts, the Executive and the Waitlist)

## NEWJOB
which job should run next
(its address, octal 67, was fixed by the hardware wiring)

## STATE
16 words of on/off flags shared by the whole program

## MPAC
the running job's math accumulator, followed by its other saved state

## FAILREG
the three stored alarm codes

## VAC1USE
five work areas of about 43 words each
(running out of these causes alarm 1201)

## RN
the LM's current position, followed by its velocity and their time

## WCHPHASE
current landing phase:
-1 ignition planning, 0 braking, 1 approach, 2 vertical

## LST1
time gaps between the waiting tasks

## LST2
addresses of the nine waiting tasks

## PHSNAME1
restart points: where each piece of work continues after a restart

## RLS
position of the landing site on the Moon

## RBRFG
target position for the braking phase, followed by its other targets
(loaded before launch)

## TIG
time of ignition

## WHICH
which program's table the ignition routine should use

## TTF/8
time left until the current phase's target, divided by 8

## RODCOUNT
clicks of the rate-of-descent switch not yet used
