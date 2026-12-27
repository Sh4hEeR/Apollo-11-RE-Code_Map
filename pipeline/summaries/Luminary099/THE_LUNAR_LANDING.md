---
title: The Lunar Landing
category: guidance
icon: moon
body: moon
status: draft
summary: Starts program P63, the braking phase. It works out when to light the descent engine, helps the crew align and turn the spacecraft, then hands over to the ignition routine. It also holds P68, which confirms the landing.
---
## P63LM
save a restart point
check that the inertial platform is ready
tell the ignition routine to use the P63 table
set the thrust monitor's limits
mark guidance as "ignition planning" (phase -1)
turn off the radar tracking signal
clear old flags, stop programs P20 and P25, and mark that we are over the Moon

## IGNALG
work out where the landing site will be at the planned landing time
predict the LM's position and speed about 664 seconds before that
allow up to 40 rounds of refinement
set starting values for the guidance matrix and time-to-go

## IGNALOOP
convert the predicted position and speed into platform coordinates
compute lunar gravity at that point
run three passes of the landing guidance
(guidance returns to DDUMCALC)

## DDUMCALC
compute how far off the ignition time guess is
add that correction to the guess
IF the correction is small enough:
    go to DDUMGOOD
predict the LM's position and speed at the new time
go back to IGNALOOP

## DDUMGOOD
ignition time = final guess - time until throttle-up
compute how far the landing site will be from the LM's orbital plane
save the thrust direction for the turn to burn attitude

## ASTNCLOK
start the countdown clock display and end this job
(the program continues at ASTNRET when the astronaut responds)

## ASTNRET
offer the astronaut a fine alignment of the platform
turn the LM to point the engine in the burn direction

## P63SPOT3
WHILE the landing radar antenna is not in position 1:
    ask the astronaut to move it
    IF the astronaut answers "terminate": leave the program
    IF the astronaut answers "proceed": check the antenna again
    IF the astronaut answers "enter": continue anyway

## P63SPOT4
prepare the landing radar
jump to BURNBABY, the ignition routine
(original comment: "OFF TO SEE THE WIZARD...")

## LANDJUNK
(P68: landing confirmation)
clear the attitude error and allow a loose 5-degree deadband
mark that the LM is on the surface and that aborts are no longer allowed
compute latitude, longitude and altitude from the final position
save that position as the landing site
show it to the astronaut
save the LM's orientation for later alignment on the surface
return to idle (P00)
