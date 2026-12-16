"""2-D steady flat-plate vortex-panel reference, independent of the browser.

Uses point vortices at quarter-chord and collocation at three-quarter-chord of
uniform panels.  The discrete-vortex Kutta convention places a vortex at each
quarter-chord and a collocation point at each three-quarter-chord; no explicit
wake panel or viscous boundary layer is modeled.  The analytic thin-airfoil
lift slope is 2*pi per radian.  This is a potential-flow reference, not CFD.
"""
from __future__ import annotations

import math
import numpy as np


def solve(n: int = 64, alpha_deg: float = 5.0, chord: float = 1.0, speed: float = 8.5):
    if n < 2 or chord <= 0 or speed <= 0:
        raise ValueError('n >= 2, chord > 0 and speed > 0 required')
    alpha = math.radians(alpha_deg)
    dx = chord / n
    vortex = (np.arange(n) + .25) * dx
    collocation = (np.arange(n) + .75) * dx
    a = 1 / (2 * math.pi * (collocation[:, None] - vortex[None, :]))
    rhs = np.full(n, speed * math.sin(alpha))
    gamma = np.linalg.solve(a, rhs)
    # Positive geometric angle: the freestream vertical component is -U sin(a).
    # The induced vertical component is A gamma. Positive gamma in this
    # discretization gives positive lift under the chosen coordinate convention.
    circulation = float(np.sum(gamma))
    cl = 2 * circulation / (speed * chord)
    residual = np.max(np.abs(a @ gamma - rhs)) / max(1.0, speed)
    density = gamma / dx
    analytic_density = 2 * speed * math.sin(alpha) * np.sqrt((chord - vortex) / vortex)
    density_error = float(np.sqrt(np.mean((density - analytic_density) ** 2)) / max(1.0, speed))
    left = np.arange(n) / n
    right = (np.arange(n) + 1) / n
    primitive = lambda x: np.sqrt(np.maximum(0.0, x * (1 - x))) + np.arcsin(np.sqrt(np.clip(x, 0.0, 1.0)))
    analytic_integral = 2 * speed * math.sin(alpha) * chord * (primitive(right) - primitive(left))
    integral_error = float(np.linalg.norm(gamma - analytic_integral) / max(1e-15, np.linalg.norm(analytic_integral)))
    return {'n_panels': n, 'alpha_deg': alpha_deg, 'chord_m': chord, 'speed_m_s': speed,
            'cl': cl, 'cl_thin_airfoil': 2 * math.pi * alpha,
            'cl_error_abs': abs(cl - 2 * math.pi * alpha),
            'cl_error_relative': abs(cl - 2 * math.pi * alpha) / abs(2 * math.pi * alpha) if alpha else 0.0,
            'circulation_m2_s': circulation, 'max_no_penetration_residual': residual,
            'gamma_density_rms_error_normalized': density_error,
            'panel_integral_l2_error_relative': integral_error,
            'evidence': '2-D steady point-vortex panel method; flat plate; no viscosity or wake panel'}


def grid_study():
    return [solve(n, alpha) for alpha in (2., 5., 8.) for n in (8, 16, 32, 64, 128, 256)]


if __name__ == '__main__':
    for row in grid_study():
        print(row)
