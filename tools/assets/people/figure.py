"""The three riders: body shape, riding pose and the frames the game drives.

Every bone is placed by an absolute frame at run time, so the pose modelled
here only has to sit in the middle of the range that the ride uses.
"""
import numpy as np
from scipy.spatial.transform import Rotation as Ro, Slerp
from human import Human, about, axis, skin, triangles

SIDES = (('l', -1), ('r', 1))
RIDERS = [
    dict(name='elena', skin='sys/skins/young_caucasian_female/young_lightskinned_female_diffuse.png',
         body=dict(gender=0, age=.53, muscle=.66, weight=.41, height=.585, proportions=.88, race=(.92, 0, .08), cup=.36, firmness=.8)),
    dict(name='marcus', skin='sys/skins/young_african_male/young_darkskinned_male_diffuse.png',
         body=dict(gender=1, age=.57, muscle=.60, weight=.42, height=.47, proportions=.88, race=(.22, .78, 0))),
    dict(name='marta', skin='skins/skins/toigo_light_skin_female_ginger/young_lightskinned_female_diffuse_ginger.png',
         body=dict(gender=0, age=.58, muscle=.62, weight=.44, height=.57, proportions=.85, race=(1, 0, 0), cup=.42, firmness=.75)),
]
FOLD = -.42                                            # trunk, radians about +z
HEAD = -.03


def frame(d, n):
    y = d / np.linalg.norm(d)
    z = n - y * (n @ y); z /= np.linalg.norm(z)
    return np.stack([np.cross(y, z), y, z], 1)


def bend(a, b, la, lb, pole):
    d = b - a; L = np.linalg.norm(d); d /= L
    x = (la * la - lb * lb + L * L) / (2 * L)
    h = np.sqrt(max(la * la - x * x, 1e-6))
    p = pole - a; p -= d * (p @ d); p /= np.linalg.norm(p)
    return a + d * x + p * h


class Figure:
    def __init__(self, lib, which):
        self.lib, self.spec = lib, RIDERS[which]
        h = self.h = Human(lib, **self.spec['body'])
        J = lambda n: h.joint('joint-' + n)
        self.root = (J('l-upper-leg') + J('r-upper-leg')) / 2
        h.v -= self.root; h.root = self.root
        self.parent = {b: (h.lib.rig[b]['parent'] or None) for b in lib.bones}
        self.rest = {b: h.ends(b)[0] for b in lib.bones}
        self.R = {b: np.eye(3) for b in lib.bones}
        self.W = lib.W.copy()
        self.solve()

    def solve(self):
        h, R, rest = self.h, self.R, self.rest
        J = lambda n: h.joint('joint-' + n)
        z = np.array([0, 0, 1.])
        trunk = Ro.from_rotvec([0, 0, FOLD]).as_matrix()
        for b in ('pelvis', 'spine_01', 'spine_02', 'spine_03', 'clavicle_l', 'clavicle_r'):
            R[b] = trunk
        R['neck_01'] = axis(z, FOLD * .52); R['head'] = axis(z, HEAD)
        fit = self.fit = {}
        fit['hip'] = float(abs(rest['thigh_r'][2]))
        thigh, shin = np.linalg.norm(rest['calf_r'] - rest['thigh_r']), np.linalg.norm(rest['foot_r'] - rest['calf_r'])
        fit['thigh'], fit['shin'] = float(thigh), float(shin)
        self.twist = {}
        for s, k in SIDES:
            hip = rest['thigh_' + s] * [1, 0, 1]
            L = (thigh + shin) * .80
            ax, az = .085, .355 * k
            ank = np.array([ax, -np.sqrt(L * L - (ax - hip[0]) ** 2 - (az - hip[2]) ** 2), az])
            pole = np.array([.26, -.36, .40 * k])
            knee = bend(hip, ank, thigh, shin, pole)
            n = np.cross(knee - hip, ank - hip); n *= np.sign(n[2])
            n0 = z
            r = lambda a, b, t: frame(t, n) @ frame(b - a, n0).T
            R['thigh_' + s] = r(rest['thigh_' + s], rest['calf_' + s], knee - hip)
            R['calf_' + s] = r(rest['calf_' + s], rest['foot_' + s], ank - knee)
            foot = Ro.from_euler('XYZ', [0, -k * .16, .12]).as_matrix()
            toe = rest['ball_' + s] - rest['foot_' + s]
            yaw = np.arctan2(toe[2], toe[0])
            R['foot_' + s] = foot @ axis([0, 1, 0], yaw); R['ball_' + s] = R['foot_' + s]
            # The arm: elbow just behind the line from shoulder to hand.
            a, b, c = rest['upperarm_' + s], rest['lowerarm_' + s], rest['hand_' + s]
            la, lb = np.linalg.norm(b - a), np.linalg.norm(c - b)
            sh = trunk @ a
            hand = np.array([.40, sh[1] - .30, .20 * k]); wrist = hand - np.array([.075, .008, 0])
            d = wrist - sh; reach = np.linalg.norm(d)
            if reach > .955 * (la + lb):
                wrist = sh + d / reach * .955 * (la + lb)
            el = bend(sh, wrist, la, lb, np.array([-.1, sh[1] - .35, (abs(sh[2]) + .05) * k]))
            n = np.cross(el - sh, wrist - sh); n /= np.linalg.norm(n)
            m = np.cross(b - a, c - b); m /= np.linalg.norm(m)
            if n[2] * m[2] < 0 and abs(m[2]) > .2:
                m = -m
            R['upperarm_' + s] = frame(el - sh, n) @ frame(b - a, m).T
            R['lowerarm_' + s] = frame(wrist - el, n) @ frame(c - b, m).T
            # Knuckles upright and turned in a little, thumb uppermost.
            f = lambda i, j: J(f'{s}-finger-{i}-{j}')
            along, over = f(3, 1) - c, f(2, 1) - f(5, 1)
            d = wrist - el; d = d / np.linalg.norm(d)
            fwd = d * [1, .8, .4]; fwd = fwd / np.linalg.norm(fwd)
            up = np.array([0, 1., -.42 * k])
            H = frame(fwd, up) @ frame(along, over).T
            R['hand_' + s] = H
            # Fingers close round the rein.
            across = over / np.linalg.norm(over)
            for name, i, curl in (('index', 2, (62, 88, 42)), ('middle', 3, (70, 92, 48)), ('ring', 4, (74, 92, 50)), ('pinky', 5, (76, 88, 48))):
                turn = 0
                own = f(i, 4) - f(i, 1); palm = np.cross(across, own)
                ax_ = across - own * (across @ own) / (own @ own)
                for q in range(3):
                    turn += np.radians(curl[q])
                    A, B = axis(ax_, turn), axis(ax_, -turn)
                    # Curl towards the palm side whichever way the axis points.
                    pick = A if self.palmward(A @ own, s, along, over) > self.palmward(B @ own, s, along, over) else B
                    if q == 0:
                        sign = 1 if pick is A else -1
                    R[f'{name}_0{q+1}_{s}'] = H @ axis(ax_, sign * turn)
            own = f(1, 4) - f(1, 2)
            palm = self.normal(s, along, over)
            for q, (inn, flex) in enumerate(((.30, .10), (.52, .46), (.62, .86))):
                M = axis(over, 0)
                M = axis(np.cross(own, palm), inn) @ axis(palm, sign * 0)
                fold = axis(np.cross(own, along - over * .9), flex)
                R[f'thumb_0{q+1}_{s}'] = H @ fold @ M
        self.trunk = trunk

    def normal(self, s, along, over):
        n = np.cross(along, over); n /= np.linalg.norm(n)
        # The palm faces the thigh in the standing pose.
        return n if n @ np.array([0, -1, (1 if s == 'l' else -1) * .8]) > 0 else -n

    def palmward(self, d, s, along, over):
        return d @ self.normal(s, along, over)

    def matrices(self, t=1.):
        """Absolute bone matrices part way from standing (0) to riding (1)."""
        out, P = {}, {}
        for b in self.order():
            M = Slerp([0, 1], Ro.from_matrix([np.eye(3), self.R[b]]))(t).as_matrix()
            p, q = self.parent[b], self.rest[b]
            pos = q * [1, 1, 1] if p in (None, 'Root') else (out[p] @ np.append(q, 1))[:3]
            if b in ('thigh_l', 'thigh_r'):
                pos = q
            out[b] = about(M, q, pos)
        return [out[b] for b in self.lib.bones]

    def order(self):
        done, left = [], list(self.lib.bones)
        while left:
            for b in list(left):
                if self.parent[b] in (None, 'Root') or self.parent[b] in done:
                    done.append(b); left.remove(b)
        return done

    def posed(self, v, W, t=1.):
        return skin(v, W, self.matrices(t))


def body_faces(lib):
    return lib.faces[lib.group == 'body']
