---
title: Landing Guidance Equations
category: guidance
icon: target
body: ringed
status: draft
summary: The guidance loop that flies the LM down to the surface. On each pass it checks the astronaut's switches, updates the landing site, computes the thrust and direction needed, and commands the throttle and autopilot.
---
## LUNLAND
(normal entry, once per guidance cycle)
save a restart point
continue at GUILDEN

## GUILDEN
IF the astronaut has selected manual throttle: start P67
ELSE IF we were in P67: start P66
ELSE continue at STABL?

## STABL?
IF attitude-hold is off: continue automatic guidance
ELSE IF already in P66: continue P66
ELSE IF the rate-of-descent switch was clicked: start P66
ELSE continue automatic guidance

## STARTP66
desired descent rate = current descent rate
reset the accelerometer history and throttle memory
switch to the vertical phase

## GUILDRET
clear the rate-of-descent click count
save the previous pass time and read the new one
IF this is the first pass of a phase:
    run that phase's start-up routine

## STARTP64
announce program P64, the approach phase
adjust the time-to-go for the new target
start listening for landing-site changes from the hand controller

## TTFINCR
time-to-go += time since the last pass
move the landing site to account for the Moon's rotation
update the time displays

## REDESIG
IF the astronaut may move the landing site and time remains:
    collect the hand-controller clicks
    shift the line of sight by those angles
    keep the new point safely below the horizon
    landing site = where that line meets the surface

## RGVGCALC
compute velocity relative to the Moon's surface
convert position and velocity into landing-site coordinates
compute horizontal speed, range and look angle for the displays

## TTF/8CL
build a cubic equation from the current state and the phase target
solve it for the time-to-go, starting from the last value
IF no solution is found:
    raise alarm 1406
    (during ignition planning: abort to P00)
    (during flight: hold attitude and continue)

## QUADGUID
acceleration needed = target acceleration
    + 6 x (target velocity + current velocity) / time-to-go
    + 12 x (target position - current position) / time-to-go squared
(the terms are adjusted slightly for system lag)

## AFCCALC1
convert the needed acceleration back to platform coordinates
subtract gravity to get the thrust acceleration
limit the horizontal part to what the engine can deliver

## CGCALC
IF the phase target is not too close:
    rebuild the landing-site coordinate axes

## EXTLOGIC
IF time-to-go has reached this phase's end point:
    move to the next phase
leave through this phase's exit routine

## EXNORM
point the window at the landing site
blend towards straight ahead when the line of sight nears the thrust axis

## STEER?
IF steering is off: stop any rotation (unless in attitude hold)
ELSE IF the arithmetic overflowed:
    raise alarm 1410
    stop any rotation (unless in attitude hold)
ELSE:
    set the throttle
    send the desired attitude to the autopilot

## DISPEXIT
IF nothing else needs the display:
    show the display for the current phase
end this job

## P65VERT
(automatic vertical descent)
acceleration needed = (final velocity - current velocity) / time constant
continue at AFCCALC1

## P66VERTA
(astronaut controls the descent rate)
schedule RODTASK to repeat the calculation one second from now
continue at RODCOMP

## RODCOMP
desired descent rate += switch clicks x rate per click
read the accelerometers and update velocity and altitude
compute the thrust needed to reach the desired rate
allow for engine lag and spacecraft tilt
keep the thrust within the engine's limits
set the throttle and update the display

## PITFALL
(interrupt: the hand controller moved during P64)
IF not in P64: ignore it
remember which direction was pressed
check again in 0.05 seconds

## REDESMON
wait until the controller is released
count the click, then listen for the next one

## COUNT'EM
IF in attitude hold: ignore the click
left / right: move the landing site 2 degrees
forward / back: move the landing site 1/2 degree

## DESCBITS
(interrupt: the rate-of-descent switch was clicked)
add or subtract one click

## ROOTPSRS
(finds a root of a polynomial with Newton's method)
REPEAT up to 8 times:
    correction = polynomial value / slope
    guess = guess - correction
UNTIL the correction is small enough
report failure if it never settles
