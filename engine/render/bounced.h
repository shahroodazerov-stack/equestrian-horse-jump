// THE LIGHT THAT COMES BACK. A lamp or the sun gives light to the sand, and the sand gives it on: to the boards, to
// the underside of a balcony, to a vault, and those to each other. Under a stand it is dark because little of the sky
// is seen there, and not black because the sand before it is bright. No lamp of a renderer says any of that, so
// without it every wall of a hall has the same light, and the hall has no depth.
//
// Worked out once, when a place is built. Over the place lies a grid of points. From each of them rays go out
// evenly to all sides, and each says what it sees: the sky, or a surface with the light that falls on it straight
// from the lamps (with a second ray for the shade) and with the light that comes back from everywhere else. The last part is
// what the grid itself said one round before, so each round adds one more bounce (after Majercik and others,
// "Dynamic Diffuse Global Illumination with Ray-Traced Irradiance Fields", JCGT 2019, here with nothing that moves).
// The first rounds go over a grid of a third as many points along each side; what comes back is soft.
//
// A point keeps, for each colour, how much light there is as a mean over all sides, how much more of it comes from above than from below, and
// how much more from above and below than from the sides; and for all three together from which side. With n the way a surface looks:
//       light(n) = mean (1 + x n.x + z n.z) + up n.y + tall (3 n.y^2 - 1) / 2
// These are the first four harmonics of the light and the upright one of the next five (Ramamoorthi and Hanrahan, "An
// efficient representation for irradiance environment maps", 2001). Without the last one a floor deep under a
// roof, which has its light from the open side alone, had twice as much of it as there is. And with one direction for all three colours the
// roof of a stand over a lawn was orange: blue comes from the sky and yellow from the grass.
//
// What leaves here is not the light itself but its share of the light over the ring. The lens and the lamps of
// every place were set by eye and by photographs for the ring, and there nothing changes.
#pragma once
#include "render/lamps.h"
#include "render/rays.h"
#include <vector>

namespace eq::render {
struct Surface { Vec3 colour{.4f, .4f, .4f}; f32 glow = 0; }; // the share of light it gives back, and for a screen or a lamp what it sends out, times the colour. Below nothing: it only sends out

// Light from far away or from a row of lamps so long that it comes from one side.
struct Beam {
  Vec3 to;                  // the way to it, of length one
  Vec3 light;               // on a surface that looks into it
  f32 top = kInfinity;      // metres above the ground where it hangs. What is higher throws no shade in it
};

struct Around {
  Vec3 lo; f32 step = 2.4f; // the first point, and metres between two of them along x and z
  u32 nx = 0, ny = 0, nz = 0;
  f32 high = 24;            // metres from the lowest layer to the highest. They lie closest together near the ground: high * (j / (ny - 1))^2
  // The sky: rows of `skyWide` directions from straight down to straight up, red, green and blue. As in web/light/bounce.ts.
  const f32* sky = nullptr; u32 skyWide = 48, skyTall = 24;
  Vec3 ground{.35f, .32f, .27f}, beyond{.2f, .2f, .18f}; // the colour of the ring and of the ground outside of it, which goes on for ever at height 0
  Vec2 ring{30, 45};        // half of its width and length, for that colour and for the mean
  Span<const Beam> beams; const LampField* lamps = nullptr;
  u32 rays = 96, bounces = 3;
};
struct BouncedReport {
  u32 points = 0, traced = 0, hidden = 0; // hidden: in a wall, or behind it
  f32 mean[3] = {}, way[3] = {}, up[3] = {}, tall[3] = {}; // over the ring. `up` and `tall` as a share of the mean
  f32 darkest = 0, brightest = 0;         // share of that, as a mean over all sides
};

class Bounced {
public:
  struct Point { Vec3 mean{}, up{}, tall{}; f32 x = 0, z = 0; bool good = false; };
  void build(const Rays& things, Span<const Surface> surfaces, const Around& a);
  // Light on a surface at p that looks along n, in the units of the lamps.
  Vec3 light(Vec3 p, Vec3 n) const { return fine_.light(p, n); }
  // For the card: 3 nx ny nz rows of four half numbers, one third of the depth for each: mean and x, up and z, tall. The colours as shares of the mean over the ring.
  void pack(u16* rows) const;
  const BouncedReport& report() const { return report_; }

private:
  struct Grid {
    Vec3 lo; f32 step = 1, high = 1; u32 nx = 0, ny = 0, nz = 0;
    std::vector<Point> points;
    u32 at(u32 i, u32 j, u32 k) const { return (j * nz + k) * nx + i; }
    Vec3 place(u32 i, u32 j, u32 k) const;
    Vec3 light(Vec3 p, Vec3 n) const;
    Point between(Vec3 p) const;
    void heal();
  };
  Point look(Vec3 p, const Rays& things, Span<const Surface> surfaces, const Around& a, const Grid* before) const;
  Grid fine_;
  BouncedReport report_;
  std::vector<Vec3> ways_;
};
} // namespace eq::render
