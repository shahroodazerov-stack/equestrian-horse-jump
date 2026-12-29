#include "soft/mane.h"
#include "core/profile.h"
#include <cstring>

namespace eq::soft {
namespace {
f32 clip(f32 v) { return saturate(v); }
f32 ease(f32 v) {
  const f32 u = clip(v);
  return u * u * (3 - 2 * u);
}
f32 ramp(f32 v, f32 a, f32 b) { return ease((v - a) / (b - a)); }
f32 mod(f32 v, f32 by) { return v - by * floor(v / by); }
constexpr int kLine = 21;
constexpr f32 kFist = .052f, kReach = .030f;
// The phase at which the crest is highest at walk, trot and canter.
constexpr f32 kHighest[3] = {-2.21f, -1.08f, -.55f};
} // namespace
Mane* maneMake(Allocator& from, int rows, int crest, int n, int bones) {
  if (rows < 1 || crest < 2 || crest > rows || n < 2 || n > 32 || bones < 1) return nullptr;
  Mane& m = *anim::create<Mane>(from, from);
  m.rows = rows, m.crest = crest, m.n = n, m.bones = bones, m.strings = 0;
  m.hangs[0] = m.hangs[1] = m.air = m.pace = 0;
  const auto some = [&]<class T>(T*& to, int count) {
    to = m.keep.make<T>(usize(count)).data;
    std::memset(static_cast<void*>(to), 0, sizeof(T) * usize(count));
  };
  const int k = m.knots();
  for (f32** p : {&m.step, &m.far_, &m.seat_}) some(*p, rows);
  for (f32** p : {&m.half, &m.room, &m.up_, &m.floor_, &m.slow_, &m.loose_}) some(*p, k);
  for (Vec3** p : {&m.at, &m.skin, &m.out, &m.p, &m.skinNow, &m.outNow, &m.lies_, &m.face_, &m.by_, &m.goal_, &m.goalWas_, &m.speed_, &m.mirror_,
                   &m.dirs_, &m.pace_, &m.push_})
    some(*p, k);
  some(m.own, 4 * rows), some(m.share, 4 * k), some(m.bone, 4 * k), some(m.string, rows);
  some(m.seconds, 1), some(m.now, 1), some(m.joint, bones), some(m.world, 1), some(m.line, 2 * kLine), some(m.fist, 2);
  some(m.curves, 8 * k), some(m.middle_, crest), some(m.turns_, crest), some(m.here_, crest), some(m.grew_, crest);
  some(m.cord_, 256 * (n + 1)), some(m.many_, 256);
  return &m;
}
void Mane::ready() {
  const int w = n + 1;
  for (int i = 0; i < rows; i++)
    for (int j = 1; j <= n; j++) lies_[i * w + j] = (at[i * w + j] - at[i * w + j - 1]) / step[i];
  grew_[0] = 0;
  const auto flat = [](Vec3 a, Vec3 b) { return length(Vec2(a.x - b.x, a.y - b.y)); };
  for (int i = 1; i < crest; i++) grew_[i] = grew_[i - 1] + max(1e-5f, flat(at[i * w], at[(i - 1) * w]));
  for (int i = 0; i < rows; i++) {
    if (i < crest) {
      far_[i] = grew_[i];
      continue;
    }
    int k = 0;
    while (k < crest - 2 && at[(k + 1) * w].x < at[i * w].x) k++;
    const f32 a = at[k * w].x, b = at[(k + 1) * w].x;
    far_[i] = grew_[k] + (grew_[k + 1] - grew_[k]) * clip((at[i * w].x - a) / max(1e-5f, b - a));
  }
  strings = 0;
  for (int i = 0; i < rows; i++) strings = max(strings, string[i] + 1);
  // How fast each link swings back: stiff at the root, at the end a pendulum. Hair is no string, so a little faster than that.
  for (int i = 0; i < rows; i++) {
    const int kind = int(own[4 * i + 3]);
    const f32 end = 1.12f * sqrt(9.81f / max(.04f, step[i] * f32(n))), root = kind == brush_ ? 110.f : 30.f;
    for (int j = 1; j <= n; j++) {
      const f32 f = f32(j) / f32(n);
      // What holds it at the root is its own stiffness, and that knows no weight. Even at the end no more than some of what bends it
      // is: without any it lies back in the air and does not stand up.
      loose_[i * w + j] = kind == brush_ ? .02f : (kind == stray_ ? .3f : .58f) * ease(.25f + .75f * f);
      slow_[i * w + j] = kind == brush_ ? root : root + (end - root) * sqrt(f) * (kind == brow_ ? .94f : 1.f);
    }
  }
}
// Every joint of the horse carries a point by its matrix alone.
void Mane::carry() {
  const int k = knots();
  for (int i = 0; i < k; i++) {
    F4 s(0.f), o(0.f);
    for (int c = 0; c < 4; c++) {
      const f32 w = share[4 * i + c];
      if (!(w > .004f)) continue;
      const Vec4* e = joint[bone[4 * i + c]].c;
      s += (wide(e[0]) * skin[i].x + wide(e[1]) * skin[i].y + wide(e[2]) * skin[i].z + wide(e[3])) * w;
      o += (wide(e[0]) * out[i].x + wide(e[1]) * out[i].y + wide(e[2]) * out[i].z) * w;
    }
    skinNow[i] = narrow(s), outNow[i] = narrow(o);
  }
}
// A lock turns as one with the neck between its root and its end.
void Mane::turn(int i, Mat3& to) const {
  F4 c[3] = {F4(0.f), F4(0.f), F4(0.f)};
  const int kind = int(own[4 * i + 3]);
  for (int j = i < crest || kind == stray_ ? 0 : n; j <= n; j += n)
    for (int q = 0, k = 4 * (i * (n + 1) + j); q < 4; q++, k++) {
      if (share[k] < .004f) continue;
      const Vec4* e = joint[bone[k]].c;
      for (int a = 0; a < 3; a++) c[a] += wide(e[a]) * share[k];
    }
  for (int a = 0; a < 3; a++) to.c[a] = narrow(c[a]);
  to = to * (1 / max(1e-4f, length(to.c[1])));
}
// When he puts his head to the ground the skin of the crest gets longer, and most of it before the withers. The locks share it
// evenly, or there would be a bald place.
f32 Mane::share_() {
  for (int i = 0; i < crest; i++) {
    turn(i, turns_[i]);
    F4 s(0.f);
    const Vec3 a = at[i * (n + 1)];
    for (int c = 0, k = 4 * i * (n + 1); c < 4; c++, k++) {
      if (share[k] < .004f) continue;
      const Vec4* e = joint[bone[k]].c;
      s += (wide(e[0]) * a.x + wide(e[1]) * a.y + wide(e[3])) * share[k];
    }
    middle_[i] = narrow(s);
    here_[i] = i ? here_[i - 1] + max(1e-5f, distance(middle_[i], middle_[i - 1])) : 0;
  }
  const f32 by = here_[crest - 1] / grew_[crest - 1];
  int k = 0;
  for (int i = 0; i < rows; i++) {
    if (int(own[4 * i + 3]) == brow_) continue;
    if (i >= crest) k = 0;
    const f32 to = far_[i] * by;
    while (k < crest - 2 && here_[k + 1] < to) k++;
    seat_[i] = f32(k) + clip((to - here_[k]) / (here_[k + 1] - here_[k]));
  }
  return by;
}
// The formula of the stride, for a picture out of the blue: web/horse/hair-swing.ts.
void Mane::swing() {
  const Now& e = *now;
  const f32 air_ = e.touch < 0 && e.flight > 0 ? -e.touch : 0, gone = air_ > 0 ? e.flight + e.touch : 0;
  for (int i = 0; i < rows; i++) {
    const f32 soft = own[4 * i], moment = own[4 * i + 2];
    const int kind = int(own[4 * i + 3]);
    const bool front = kind == brow_;
    const f32 loose = (kind == brush_   ? .04f
                       : kind == stray_ ? .5f
                       : front          ? .70f
                                        : 1.f) *
                      (.65f + .35f * soft) * (front ? 1.f : .30f + .70f * ease(moment / 2.2f));
    for (int j = 1; j <= n; j++) {
      const f32 f = f32(j) / f32(n), lag = .75f + .9f * f + (front ? .10f : .16f) * moment, w = loose * (.15f + .85f * f);
      f32 lift = 0, high = 0, side = 0;
      if (e.ground > .001f)
        for (int s = 0; s < int(e.strides); s++) {
          const f32 phase = e.stride[s][0], walk = e.stride[s][1], trot = e.stride[s][2], canter = e.stride[s][3];
          if (canter > 0) {
            const f32 a = phase - kHighest[2] - lag, c = cos(a);
            lift += canter * (c > 0 ? .29f * c * sqrt(c) : .11f * c), high += .17f * canter * sin(a + .5f),
                side += .09f * canter * sin(a + moment * .5f);
          }
          if (trot > 0) {
            const f32 c = cos(2 * phase - kHighest[1] - 1.3f * lag);
            lift += trot * (c > 0 ? .16f * c : .07f * c);
          }
          if (walk > 0) lift += .035f * walk * cos(2 * phase - kHighest[0] - .8f * lag);
        }
      lift *= e.ground * (1 + .5f * e.bounce), high *= e.ground, side *= e.ground;
      if (air_ > 0) {
        const f32 u = clip((gone - .05f - .10f * f - .02f * mod(moment, 4.f)) / .22f), v = clip((air_ + .05f) / .12f);
        lift += .56f * ease(u) * (.55f + .45f * v) + .15f * u * clip(air_ / .1f) * sin(gone * 31 + moment * 2.3f + 4 * f);
        high += .42f * ease(u) * v - .22f * sin(kPi * clip(gone / .2f));
      } else if (e.touch < 1.2f) {
        const f32 s = max(0.f, e.touch - .05f * f - .02f * mod(moment, 1.f)), left = exp(-8 * s) * (1 - ease((e.touch - .8f) / .4f));
        lift += .41f * left * cos(s * 21), high += left * (.175f * cos(s * 19) + .42f * sin(s * 19));
      }
      const int k = i * (n + 1) + j;
      up_[k] = lift * w, by_[k] = {(front ? .10f : -.06f) * lift * w, high * w, side * w};
    }
  }
}
Vec3 Mane::aside(int kind, Vec3 v) const {
  const int held = int(now->held);
  if (!held) return v;
  const bool right = v.z > (kind == left_ ? .01f : -.01f);
  const Vec3* l = line + (right ? 0 : kLine);
  const f32 d = right ? 1.f : -1.f, g = held & (right ? 1 : 2) ? (v.x - l[0].x) / (l[kLine - 1].x - l[0].x) * f32(kLine - 1) : -1;
  if (g > 0 && g < f32(kLine - 1)) {
    const int i = int(g);
    const f32 f = g - f32(i), dy = abs(v.y - lerp(l[i].y, l[i + 1].y, f)), over = d * lerp(l[i].z, l[i + 1].z, f) + .013f - .35f * dy;
    // Only a rein that lies at the neck has hair over it. One that is held away from it has the hair behind it.
    if (dy < .034f && d * v.z < over && over - d * v.z < kReach) v.z = d * over;
  }
  for (int h = 0; h < 2; h++) {
    const Vec3 to = v - fist[h];
    const f32 far = length(to);
    if (far >= kFist || far < 1e-4f || !(held & (h ? 2 : 1))) continue;
    v = fist[h] + to * (kFist / far);
  }
  return v;
}
// One line after the other from the root down. Every link goes where it lies at rest on the skin that has moved, but the weight of the
// hair and the air pull it away from there, more towards the end.
void Mane::solve(f32 t, bool swings, Vec3* to) {
  const Now& e = *now;
  const f32 wet = e.wet, gust = .55f + .30f * sin(t * 1.7f) + .22f * sin(t * 3.9f + 1), still = .055f * gust * (1 - .8f * wet),
            blow = air * e.speed * e.speed * (1 - .6f * wet), dry = 1 - .5f * wet, by = .85f * pace / share_();
  const int w = n + 1;
  for (int i = 0; i < rows; i++) {
    const f32 soft = own[4 * i], drag = own[4 * i + 1], moment = own[4 * i + 2], L = step[i];
    const int kind = int(own[4 * i + 3]), root = i * w;
    const bool front = kind == brow_, falls = kind == crest_ || kind == left_;
    if (e.few != 0 && !front) continue;
    const f32 seat = seat_[i];
    const int at0 = int(seat), at1 = min(crest - 1, at0 + 1);
    const f32 part = seat - f32(at0);
    Mat3 M;
    if (front) turn(i, M);
    else
      for (int c = 0; c < 3; c++) M.c[c] = lerp(turns_[at0].c[c], turns_[at1].c[c], part);
    // Which way is down, against where it was as the hair was laid.
    Vec3 down = M.c[1] - Vec3(0, 1, 0);
    // Combed over to its side it stays there as he raises the neck: hair on hair slides less gladly along the crest than down from it.
    if (!front) down -= M.c[0] * (.75f * min(0.f, dot(down, M.c[0])));
    // On a crest that lies level nothing holds it up any more, and it falls to its side.
    const f32 level = front ? 1.f : 1 + 1.6f * clip(1 - M.c[1].y), aside_ = (level - 1) * (kind == left_ ? -.5f : .5f);
    // The air breaks up behind the ears and the rider's hands: locks side by side lift together, a little later towards the withers.
    const f32 a = t * 8.6f - moment, flap = sin(a) + .5f * sin(1.83f * a + moment * 3), flut = sin(.83f * a + 1), side = sin(1.21f * a + 2),
              fast = blow * drag *
                     (front            ? .42f
                      : kind == stray_ ? .35f
                                       : 1.f);
    const Vec3 wind(-fast * (1 + .22f * flap) - .5f * still, fast * (.10f + .22f * flut) + .18f * still,
                    .8f * still * sin(t * 1.3f + moment * .4f) +
                        fast * ((front           ? 0.f
                                 : kind == left_ ? -.07f
                                                 : .07f) +
                                .14f * side) +
                        e.sweep * fast * .25f);
    if (front) {
      F4 s(0.f);
      for (int c = 0; c < 4; c++) {
        const f32 q = share[4 * root + c];
        const Vec4* o = joint[bone[4 * root + c]].c;
        if (q > .004f) s += (wide(o[0]) * at[root].x + wide(o[1]) * at[root].y + wide(o[2]) * at[root].z + wide(o[3])) * q;
      }
      to[root] = narrow(s);
    } else to[root] = lerp(middle_[at0], middle_[at1], part) + M.c[2] * at[root].z;
    // The skin under it is that of the lock which grew here.
    const int skins = front ? root : w * int(floor(seat + .5f));
    face_[root] = outNow[skins];
    const Vec3 first = to[root];
    for (int j = 1; j <= n; j++) {
      const int k = root + j;
      const f32 f = f32(j) / f32(n), hang = (hangs[0] + (hangs[1] - hangs[0]) * f) * soft * (kind == stray_ ? .4f : 1.f) * level;
      // Close to the skin the air is slow. Hair lies on hair and on skin and holds on to it: it leaves a forehead that hangs over less
      // gladly than it slides along it.
      const f32 open = .25f + .75f * min(1.f, f * 1.5f), off = dot(down, outNow[skins + j]),
                up = (swings ? up_[k] * (1 - .8f * wet) : 0) - (off > 0 ? .55f * off * hang : 0);
      Vec3 d = mul(M, lies_[k] + Vec3(0, 0, aside_)) + down * hang + wind * open + outNow[skins + j] * up;
      if (swings) d += by_[k] * dry;
      // A lock does not kink: each link would go on where the last one pointed.
      if (j > 1) d += (to[k - 1] - to[k - 2]) * (.35f / L);
      Vec3 v = to[k - 1] + d * (L / max(1e-5f, length(d)));
      Vec3 face, foot;
      f32 deep = 0;
      // Hair that streams back lies over the neck of the locks behind it. What is pushed out of that must also keep its length, so a few times in
      // turn.
      for (int c = 0; c < 4; c++) {
        int s = skins + j;
        Vec3 q = v;
        f32 over = 0;
        if (falls) {
          // Ahead, up and to the side are those of the neck here and not of the ground: he may have his nose in the grass.
          const f32 gone = dot(M.c[0], v - first) - at[k].x + at[root].x, high = dot(M.c[1], v) - .004f;
          const int near = w * clamp(int(floor(seat + gone * by + .5f)), 0, crest - 1);
          int m = j;
          while (m > 0 && dot(M.c[1], skinNow[near + m]) < high) m--;
          s = near + m;
          // Thrown over the crest it lies on the other side, which is the same seen in a mirror along the middle of the neck. The skin that is
          // known there is the left one where the locks beside it fall to the left.
          // At the very top it is where that one grew that says which way the skin falls off there, three fingers left or right of the middle. For
          // hair on the other side that was a ramp: with the neck level it climbed it, and one lock in twenty stood up in a loop.
          over = dot(M.c[2], v - skinNow[near]) + skin[near].z;
          const bool own_side = !m ? over * dot(M.c[2], outNow[near]) >= 0 : int(own[4 * (near / w) + 3]) == left_ ? over <= .004f : over >= -.004f;
          if (own_side) over = 0;
          else q -= M.c[2] * (2 * over);
        }
        face_[k] = outNow[s];
        const f32 in = dot(q - skinNow[s], outNow[s]) - room[k];
        face = over != 0 ? outNow[s] - M.c[2] * (2 * dot(outNow[s], M.c[2])) : outNow[s];
        foot = v - face * in, deep = in;
        if (in > -1e-4f) break;
        v -= face * in;
        d = v - to[k - 1];
        v = to[k - 1] + d * (L / max(1e-5f, length(d)));
      }
      if (falls && j > 1) v = aside(kind, v);
      to[k] = v;
      // Where it belongs it may always be.
      mirror_[k] = face, floor_[k] = min(dot(face, foot), dot(face, v));
    }
  }
  if (wet > 0) stringUp(to);
}
// Wet it hangs together in a few strings that stick to the skin.
void Mane::stringUp(Vec3* to) const {
  const int w = n + 1;
  const f32 wet = now->wet;
  for (int i = 0; i < strings * w; i++) cord_[i] = {};
  for (int i = 0; i < strings; i++) many_[i] = 0;
  for (int i = 0; i < rows; i++) {
    if (int(own[4 * i + 3]) == brush_) continue;
    many_[string[i]]++;
    for (int j = 0; j <= n; j++) cord_[string[i] * w + j] += to[i * w + j];
  }
  for (int i = 0; i < rows; i++) {
    const int kind = int(own[4 * i + 3]);
    if (kind == brush_) continue;
    const f32 one = 1 / many_[string[i]];
    for (int j = 1; j <= n; j++) {
      const int k = i * w + j;
      to[k] += (cord_[string[i] * w + j] * one - to[k]) * (.93f * wet * ramp(f32(j) / f32(n), .05f, .60f));
      if (kind != brow_ && many_[string[i]] >= 2) continue;
      const f32 over = dot(to[k] - skinNow[k], outNow[k]) - .002f;
      if (over < 0 || (wet > .5f && j > 1 && over < .03f)) to[k] -= outNow[k] * (over < 0 ? over : over * .6f * wet);
    }
  }
}
// From the last picture to this one, in the horse's frame of now. The world stands still, so the hair keeps its way and its speed while
// the horse moves on.
//
// Every link is a pendulum that wants to point as its goal does. Its upper end is carried along, and a pendulum whose hold speeds up hangs back
// by as much as that is against its own weight: at a landing it is pressed down with twice that and more, and in the air, where hold and hair fall
// together, nothing pulls it down at all. speed_ is how fast the direction of a link changes, pace_ how fast its goal goes.
void Mane::move(f32 dt) {
  EQ_PROFILE("soft: mane moves");
  const int w = n + 1, steps = clamp(int(dt * 120 + .5f), 1, 12);
  const f32 h = dt / f32(steps), wet = now->wet;
  // Where the last frame lies in this one.
  const Mat4 back = mul(inverseAffine(*world), worldWas_);
  for (int i = 0; i < rows; i++)
    for (int j = 0; j <= n; j++) {
      const int k = i * w + j;
      goalWas_[k] = mulPoint(back, goalWas_[k]), p[k] = mulPoint(back, p[k]);
      const Vec3 goes = (goal_[k] - goalWas_[k]) / dt, was = fresh_ ? goes : mulDirection(back, pace_[k]);
      pace_[k] = goes;
      // A blow harder than eight times its weight tells the hair no more.
      const Vec3 more = goes - was;
      push_[k] = more * (min(1.f, 80 * dt / max(1e-6f, length(more))) / (9.81f * f32(steps)));
      speed_[k] = fresh_ ? Vec3() : mulDirection(back, speed_[k]);
      if (j) dirs_[k] = fresh_ ? (p[k] - p[k - 1]) / step[i] : mulDirection(back, dirs_[k]);
    }
  fresh_ = false;
  // What the hair loses in rubbing on the hair beside it. Wet it hangs dead.
  const f32 damp = .26f + .5f * wet;
  for (int s = 0; s < steps; s++) {
    const f32 to = f32(s + 1) / f32(steps);
    Vec3 beside[33] = {}; // how far the links of the lock before this one point away from their goals
    int last = -1;
    for (int i = 0; i < rows; i++) {
      const int kind = int(own[4 * i + 3]), root = i * w;
      if (now->few != 0 && kind != brow_) continue;
      if (kind != last || kind == stray_)
        for (Vec3& b : beside) b = {};
      last = kind;
      const f32 L = step[i], one = 1 / L;
      p[root] = lerp(goalWas_[root], goal_[root], to);
      Vec3 above = p[root], aboveWas = goalWas_[root], held = p[root];
      for (int j = 1; j <= n; j++) {
        const int k = root + j;
        const Vec3 goal = lerp(goalWas_[k], goal_[k], to), want = (goal - above) * one;
        const Vec3 turns = ((goal_[k] - goal_[k - 1]) - (goalWas_[k] - aboveWas)) * (one / dt);
        const Vec3 was = dirs_[k];
        const f32 q = slow_[k], c = 2 * damp * q;
        // As if the end of the step were known, which is steady however stiff it is. Locks side by side hang in each other.
        Vec3 v = (speed_[k] - push_[k - 1] * (q * q * loose_[k]) + ((want + beside[j] * .45f - was) * (q * q) + turns * c) * h) /
                 (1 + h * c + h * h * q * q);
        Vec3 d = was + v * h;
        d *= 1 / max(1e-5f, length(d));
        Vec3 x = held + d * L;
        const f32 deep = dot(mirror_[k], x) - floor_[k];
        if (deep < 0) {
          d = x - mirror_[k] * deep - held;
          d *= 1 / max(1e-6f, length(d));
          x = held + d * L;
        }
        v = (d - was) / h;
        // It claps on the neck and does not spring off it, and there it slides less gladly.
        if (deep < 0) v = turns + (v - turns) * exp(-20 * h);
        // On the ground it stays where it came down, until he drags it along.
        if (grounded_) {
          const f32 under = dot(ground_, x) - rests(i);
          if (under < 0) {
            d = x - ground_ * under - held;
            d *= 1 / max(1e-6f, length(d));
            d = normalize(lerp(d, was, .5f));
            x = held + d * L;
            x += ground_ * max(0.f, rests(i) - dot(ground_, x));
            v = (d - was) / h * .5f;
          }
        }
        speed_[k] = v, dirs_[k] = d, p[k] = x;
        beside[j] = d - want, above = goal, aboveWas = goalWas_[k], held = x;
      }
    }
  }
  if (now->held != 0)
    for (int i = 0; i < crest; i++)
      for (int j = 2; j <= n; j++) p[i * w + j] = aside(int(own[4 * i + 3]), p[i * w + j]);
}
// He has fallen, and there is ground under the hair. Seen from above a lock lies on the grass on the hair that was there before it,
// so that they do not all share one height.
void Mane::lands() {
  const f32* f = now->floor;
  grounded_ = f[0] != 0 || f[1] != 0 || f[2] != 0;
  if (!grounded_) return;
  const Vec3 up(f[0], f[1], f[2]);
  const Mat4& w = *world;
  ground_ = Vec3(dot(w.c[0].xyz(), up), dot(w.c[1].xyz(), up), dot(w.c[2].xyz(), up));
  low_ = up.y * f[3];
}
f32 Mane::rests(int lock) const { return low_ + .004f + .0025f * f32(lock * 5 % 7); }
void Mane::rest(Vec3* to) const {
  if (!grounded_) return;
  for (int i = 0; i < rows; i++) {
    const f32 least = rests(i);
    Vec3* q = to + i * (n + 1);
    for (int j = 1; j <= n; j++) {
      const f32 deep = dot(ground_, q[j]) - least;
      if (deep >= 0) continue;
      // It keeps its length and goes along the ground instead of into it.
      const Vec3 d = q[j] - ground_ * deep - q[j - 1];
      const Vec3 moved = q[j - 1] + d * (step[i] / max(1e-5f, length(d))) - q[j];
      for (int k = j; k <= n; k++) q[k] += moved;
      q[j] += ground_ * max(0.f, least - dot(ground_, q[j]));
    }
  }
}
void Mane::lay() {
  EQ_PROFILE("soft: mane");
  const f64 t = *seconds, dt = t - was_;
  const int w = n + 1, k = knots();
  carry(), lands();
  const bool goes = now->free != 0 && dt > 0 && dt < .12;
  // The clock runs for hours and the sines want less.
  const f32 clock = f32(t);
  bool follows = goes;
  if (goes) {
    solve(clock, false, goal_);
    // Set down somewhere else: nobody rides 30 m/s.
    const Vec3 far = world->c[3].xyz() - worldWas_.c[3].xyz();
    follows = length(far) < 30 * f32(dt) + .02f;
  }
  if (follows) {
    move(f32(dt));
    for (int i = 0; i < k; i++) goalWas_[i] = goal_[i];
  } else if (dt != 0 || now->free == 0) {
    const bool rides = now->riding != 0;
    if (rides) swing();
    solve(clock, rides, p);
    // From here it goes on by itself, at first as fast as the horse.
    if (now->free != 0) {
      solve(clock, false, goalWas_);
      fresh_ = true;
    }
  }
  worldWas_ = *world, was_ = t;
  rest(p);
  for (int i = 0; i < rows; i++)
    for (int j = 0; j <= n; j++) {
      const int q = i * w + j;
      f32* to = curves + 4 * (i * 2 * w + j);
      wide(p[q], half[q]).store(to), wide(face_[q]).store(to + 4 * w);
    }
}
} // namespace eq::soft
