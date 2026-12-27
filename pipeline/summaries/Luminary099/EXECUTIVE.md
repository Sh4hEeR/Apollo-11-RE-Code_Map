---
title: Executive (Job Scheduler)
category: system
icon: checklist
body: earth
status: draft
summary: Decides which job runs, based on priority. It shares a small number of memory slots between jobs. When they run out it raises alarm 1201 or 1202, the alarms made famous during the Apollo 11 landing.
---
## NOVAC
(start a small job that needs no work area)
save the requested priority and start address
find a free job slot

## FINDVAC
(start a larger job that needs a work area)
save the requested priority and start address
continue at FINDVAC2

## FINDVAC2
look for a free work area among the 5 available
IF none is free: raise alarm 1201 and restart
reserve it, then find a free job slot

## NOVAC2
look for a free job slot ("core set")
IF none is free: raise alarm 1202 and restart

## CORFOUND
store the new job's priority and start address in the slot
IF it has a higher priority than the best job so far:
    mark it as the next job to run

## CHANJOB
swap the running job's saved state with the next job's
restore its memory bank settings
continue the new job where it left off

## JOBSLEEP
(the current job waits for an event)
remember where to continue
continue at JOBSLP1

## JOBSLP1
mark the job as asleep by making its priority negative
find another job to run

## JOBWAKE2
look for a sleeping job with the given address
IF found: make its priority positive again
ELSE: do nothing

## PRIOCH2
change the current job's priority
IF another job now has a higher priority: switch to it

## ENDJOB1
free the job's slot and work area
find the next job to run

## EJSCAN
check the priority of every waiting job
IF there is one: switch to the highest
ELSE: go idle

## DUMMYJOB
(nothing to do)
turn off the computer activity light
WHILE no job is waiting: run the computer's self-check
turn the light back on and start the new job
