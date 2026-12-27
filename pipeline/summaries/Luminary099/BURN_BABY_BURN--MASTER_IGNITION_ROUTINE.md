---
title: Burn, Baby, Burn (Master Ignition)
category: engine
icon: fire
body: star
status: draft
summary: The shared countdown and ignition sequence for the LM's engines. Programs P12, P40, P42, P61, P63 and others each supply a small table of settings and jumps, and this routine runs the countdown from it.
---
## P63TABLE
(settings and jumps used by the landing; other programs have their own table)
display to show, small-thruster burn time, routine to run after each
accelerometer reading, and where to go at each step of the countdown

## BURNBABY
save a restart point
clear leftover velocity data
check that the computer has automatic control
save the planned ignition time
make sure the engine is off
jump to this program's own start-up step

## P41SPOT
predict the LM's state 29.9 seconds before ignition
IF there isn't enough time left: move the ignition time later
schedule TIG-35
IF this is P63: start showing the countdown

## TIG-35
(35 seconds before ignition)
schedule TIG-30 in 5 seconds
blank the display for 5 seconds

## TIG-30
(30 seconds before ignition)
schedule TIG-5
restart the countdown display
IF this burn needs it: schedule the small thrusters to settle the fuel
start regular acceleration measurements

## ULLGTASK
turn on the small thrusters to settle the fuel

## TIG-5
(5 seconds before ignition)
schedule TIG-0
clear the "time reached" and "astronaut agreed" flags
ask the astronaut to enable the engine (verb 99)

## TIG-0
set the "time reached" flag
IF this is P63: schedule full throttle for later (P63ZOOM)
IF the astronaut has agreed: ignite
ELSE: wait for the astronaut

## IGNITION
turn the engine on
record the time for telemetry
allow guidance displays
jump to this program's own ignition step

## P63IGN
connect the landing displays
stop the countdown clock
allow aborts (P70 and P71)
start guidance at the braking phase

## P42IGN
set the autopilot for powered flight
start watching for loss of thrust
half a second later: turn off the small thrusters

## P63ZOOM
connect the landing guidance to the measurement cycle
go to full throttle

## COMFAIL
(the engine did not seem to be producing thrust)
stop watching the thrust and show verb 97
the astronaut chooses:
    terminate, continue, or try the ignition again

## IGNITE
(the astronaut pressed PROCEED)
IF ignition time has been reached: ignite now
ELSE: go back to the countdown and wait

## CLOKTASK
REPEAT every second until told to stop:
    schedule CLOKJOB to update the countdown display

## P40AUTO
IF the computer lacks automatic control of attitude or throttle:
    ask the astronaut to fix the switches, then check again

## KILLTASK
find a scheduled task in the waiting list
replace it with one that does nothing
IF it isn't there: do nothing
