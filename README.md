# Counting π with colliding blocks

A heavy block slides into a light one, which bounces between it and a wall. There is no friction and no energy is lost.
Count every collision, and you get the digits of π.

**[Run it in your browser](https://aarif1430.github.io/Elatic-Collision-Simulator/)**

![A heavy blue block squeezing a light orange one against a wall, while the count climbs to 31](animation.gif)

| Heavy block | Collisions |
| ---: | ---: |
| 1 kg | 3 |
| 100 kg | 31 |
| 10,000 kg | 314 |
| 1,000,000 kg | 3,141 |
| 100,000,000 kg | 31,415 |

The light block is always 1 kg. Each time the heavy one gets a hundred times heavier, you get one more digit.

## Where is the circle?

Wherever π turns up, there is a circle somewhere. Here it is hidden in the **energy**. With masses *m* and *M* and speeds
*v* and *V*, the energy never changes:

$$\tfrac12 m v^2 + \tfrac12 M V^2 = \text{constant}$$

Draw √M·V across and √m·v up, and that is the equation of a circle. The two speeds are always a point on it, and every
collision makes the point jump:

- **Light block hits the wall:** its speed turns around, so the point jumps straight down to up.
- **Blocks hit each other:** their total momentum stays the same, so the point jumps along a line that always has the same
  slope.

Together these make the zigzag in the picture. The lines always meet at the same angle θ, where tan θ = √(m/M), so the
points are spaced evenly around the circle, 2θ apart. The collisions stop when there is no room left for another step.
That makes the count the largest whole number smaller than π/θ.

With *M* = 100 *m*, θ is very close to 1/10, and π divided by 1/10 is 31.4. With 10,000 it is 1/100, which gives 314.

## How it works

Moving the blocks a little at a time goes wrong here: at 10,000 kg there are already many collisions between two frames,
and a program that checks once per frame misses them. So this one works out the exact moment of the next collision, jumps
to it, and repeats.

Nearly all the collisions happen in an instant, while the heavy block turns around. The film slows down for that part, and
shows by how much.

## Run it yourself

There is nothing to install or build. Download the code and open `index.html`.

| File | |
| --- | --- |
| `collisions.js` | The physics, the drawing and the sound |
| `index.html`, `style.css` | The page |

## Credit

The result is from Gregory Galperin,
[*Playing pool with π (the number π from a billiard point of view)*](https://www.mathnet.ru/eng/rcd790), 2003.
3Blue1Brown made it famous with
[The most unexpected answer to a counting puzzle](https://www.youtube.com/watch?v=HEfHFsfGXjs).
