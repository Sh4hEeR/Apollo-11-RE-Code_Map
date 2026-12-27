---
title: Alarm and Abort
category: system
icon: warning
body: pulsar
status: draft
summary: Records problems and decides how serious they are. Some only turn on a warning light, some restart the software and carry on, and some stop the current program.
---
## ALARM
(warn, but keep going)
save the alarm code and who raised it
return to the caller

## CHKFAIL1
IF no alarm is stored yet:
    store this one and turn on the PROGRAM ALARM light
ELSE: use the second slot, or else the third
IF all three are full:
    replace the third and mark that alarms were lost

## PRIOLARM
save the alarm
show it to the astronaut straight away and wait for a response

## BAILOUT
(serious: restart and recover)
save the alarm code
restart the software
(protected work continues from its last restart point)

## WHIMPER
jump to the software restart routine

## POODOO
(very serious: stop the current program)
save the alarm code
continue at GOPOODOO

## GOPOODOO
clear the flags for orbit calculations
IF acceleration measurements are running:
    put them into a safe idle state
ELSE:
    cancel the restart points of all active work
restart the software and return to idle (P00)

## CCSHOLE
(the program reached a branch that should be impossible)
raise alarm 1103 and stop the current program

## CURTAINS
raise alarm 217 and return to the caller

## VARALARM
same as ALARM, but the code is supplied by the caller
