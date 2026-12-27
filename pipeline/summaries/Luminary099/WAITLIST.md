---
title: Waitlist (Task Timer)
category: system
icon: clock
body: giant
status: draft
summary: Runs short tasks at a chosen time in the future. It keeps up to nine tasks in time order and uses a hardware timer to start each one.
---
## WAITLIST
(run a task after a delay given in hundredths of a second)
save the delay, the task's address and the return address
continue at WAIT2

## TWIDDLE
same as WAITLIST, but shorter to call
(only for tasks in the caller's own memory bank)

## FIXDELAY
pause the current task for a fixed time, then continue it

## VARDELAY
pause the current task for a given time, then continue it

## WAIT2
IF the delay is zero or negative: raise alarm 1204 and abort
work out when the task is due compared with the others
IF it is due first: reset the hardware timer for it
ELSE: find its place in the list
insert it, moving later tasks down
IF a task falls off the end: raise alarm 1203 and restart

## T3RUPT
(interrupt: the hardware timer ran out)
save the interrupted program's memory bank
continue at T3RUPT2

## T3RUPT2
move every task up one place in the list
set the timer for the next task
run the task that is due

## TASKOVER
(every task ends here)
IF another task is already due: run it
ELSE: return to the interrupted program

## SVCT3
(filler task that runs when the list is otherwise empty)
IF the platform is drifting freely and nobody else is using it:
    start a job to correct for gyro drift

## LONGCALL
(for delays too long for WAITLIST)
save the delay, the task's address and the return address

## LONGCYCL
IF a lot of time remains:
    wait about 82 seconds, then check again
ELSE:
    use WAITLIST for the time that is left
