---
title: Throttle Control
category: engine
icon: gauge
body: rocky
status: draft
summary: Turns the thrust that guidance wants into commands for the descent engine. The engine can throttle smoothly at lower thrust or run at full thrust, but it must avoid the range in between.
---
## THROTTLE
present thrust = measured acceleration x mass
desired thrust = guidance acceleration x mass
IF the throttle moved in the last 3 seconds:
    correct the present thrust for the change still in progress

## WHERETO
IF the engine was at full throttle:
    IF desired thrust is above the low limit: stay at full throttle
    ELSE: return to the smooth throttle range
ELSE:
    IF desired thrust is above the high limit: go to full throttle
    ELSE: throttle normally

## DOPIF
save a restart point
throttle change = desired thrust - present thrust

## DOIT
send the throttle change to the engine
remember when it was sent

## FWCOMP
work out how much of this change the next measurement will miss
(allows for guidance period, throttle speed and engine lag)
save it for the next pass

## FLATOUT
command full throttle
forget the previous throttle setting
continue at DOIT

## MASSMULT
force = acceleration x mass, in throttle pulse units
IF the result is too large: return the largest value possible
