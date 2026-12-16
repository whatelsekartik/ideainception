"""Independent TURBINE ZERO reduced-order models; no browser model is imported.

SI units throughout.  The 10 m² envelope and actual capture area are separate.
Gusts, pressure coefficients and transducer parameters are assumptions, not
measurements.  The model is an RK4 lumped ODE for mechanical candidates and an
analytic wake/orifice model; it is not CFD or coupled fluid–structure analysis.
"""
from __future__ import annotations

import math
from dataclasses import dataclass, field

RHO = 1.225
ENVELOPE = 10.0
G = 9.80665


@dataclass(frozen=True)
class Scenario:
    name: str
    wind: float
    ti: float
    seed: int = 1729


SCENARIOS = [Scenario('default', 8.5, .12), Scenario('high_wind', 15., .05),
             Scenario('zero_wind', 0., .12), Scenario('low_wind', 3., .20),
             Scenario('steady_default', 8.5, 0.), Scenario('steady_high', 15., 0.)]


def gust(t: float, scenario: Scenario) -> float:
    """Deterministic synthetic gust; not a measured turbulence spectrum."""
    if scenario.wind == 0 or scenario.ti == 0:
        return scenario.wind
    frequencies = (.17, .43, .91)
    amplitudes = (1.0, .6, .3)
    phase = (scenario.seed % 101) * .03141592653589793
    raw = sum(a * math.sin(2 * math.pi * f * t + phase * (i + 1))
              for i, (f, a) in enumerate(zip(frequencies, amplitudes)))
    rms = math.sqrt(sum(a * a for a in amplitudes) / 2)
    return max(0.0, scenario.wind * (1 + scenario.ti * raw / rms))


def dynamic_pressure(t: float, scenario: Scenario) -> float:
    wind = gust(t, scenario)
    return .5 * RHO * wind * wind


def available_power(wind: float, area: float) -> float:
    return .5 * RHO * area * wind ** 3


def betz_cp() -> float:
    return 4 * (1 / 3) * (1 - 1 / 3) ** 2


@dataclass
class State:
    x: float = 0.0
    v: float = 0.0
    direction: int = 1
    wind_work: float = 0.0
    pto_work: float = 0.0
    damping_work: float = 0.0
    stop_work: float = 0.0
    switch_work: float = 0.0
    samples: list = field(default_factory=list)
    events: list = field(default_factory=list)
    window_start: dict = field(default_factory=dict)


@dataclass(frozen=True)
class Config:
    id: str
    name: str
    capture_area: float
    mass: float
    stiffness: float
    damping: float
    pto_damping: float
    eta: float
    switch_energy: float = 0.0
    threshold: float = 0.0
    stop_limit: float = 0.0
    stop_k: float = 0.0
    stop_damping: float = 0.0
    extra: tuple = ()


PIPE_AREA = math.pi * .04 ** 2
CONFIGS = {
    'TZ-001': Config('TZ-001', 'Wind-pressure inertial U-column rectifier', .50,
                      1000.0 * .8 * PIPE_AREA, 2 * 1000.0 * G * PIPE_AREA, .15, .20, .70,
                      .002, .002, .02, 2000., 2., (PIPE_AREA, .60)),
    'TZ-002': Config('TZ-002', 'Twin-chamber pressure-differential diaphragm pump', 1.40,
                      1.5, 120., 3., 8., .75, .01, .04, .055, 4000., 15., (.70, .8, 2.0)),
    'TZ-003': Config('TZ-003', 'Wake-pressure tap combiner with compliant delay cells', .60,
                      0., 0., 0., 0., .50, 0., 0., 0., 0., 0., (.06, .60, .20, .20, 2.0)),
    'TZ-004': Config('TZ-004', 'Passive pitch-reversal cam on a wind pendulum', 1.40,
                      8 * 1.2 ** 2, 10., 1.5, 3., .75, .2, math.radians(25), .50, 1000., 8.,
                      (1.2, .9)),
    'TZ-005': Config('TZ-005', 'Self-pitching flexible-foil end-stop energy harvester (reference)', 2.00,
                      4., 12., 1., 3., .80, .1, .4, .4, 2000., 8.,
                      (1.0, 2.0, math.radians(30), .04, .08)),
    'TZ-025': Config('TZ-025', 'Opposed-sail carousel with hydraulic ground pump', 2.00,
                      10., 0., 1., 2., .75, 0., 0., 0., 0., 0., (1.0, 1.0, .9, 1.0)),
}


def coulomb(config: Config, v: float) -> float:
    if config.id == 'TZ-002':
        return config.extra[2] * math.tanh(v / .01)
    return 0.0


def stop_force(config: Config, x: float, v: float) -> tuple[float, float]:
    if not config.stop_limit:
        return 0.0, 0.0
    excess = max(0.0, abs(x) - config.stop_limit)
    if not excess:
        return 0.0, 0.0
    factor = min(1.0, excess / .02)
    return -math.copysign(config.stop_k * excess, x) - config.stop_damping * factor * v, .5 * config.stop_k * excess ** 2


def storage(config: Config, x: float, v: float) -> float:
    return .5 * config.mass * v * v + .5 * config.stiffness * x * x + stop_force(config, x, v)[1]


def force(config: Config, t: float, scenario: Scenario, x: float, v: float, direction: int,
          slope: float = 2 * math.pi) -> float:
    """External force/torque; stop forces and damping are separate."""
    q = dynamic_pressure(t, scenario)
    if config.id == 'TZ-001':
        pipe_area, cp_diff = config.extra
        # A passive spool is assumed to alternate the chamber connections. The
        # pressure head is supplied by wind; the pipe area sets hydraulic work.
        return direction * cp_diff * q * pipe_area
    if config.id == 'TZ-002':
        area, cp_diff, _ = config.extra
        # A steady differential can drive a port-switched diaphragm. Gusts
        # modulate q; this is not an assertion of a steady one-way oscillator.
        return direction * cp_diff * q * area
    if config.id == 'TZ-004':
        arm, cd_diff = config.extra
        wind = gust(t, scenario)
        relative = wind - arm * v * direction
        return direction * math.copysign(.5 * RHO * relative ** 2, relative) * config.capture_area * cd_diff * arm
    if config.id == 'TZ-005':
        chord, span, pitch, cd0, cd2 = config.extra
        wind = gust(t, scenario)
        relative = math.hypot(wind, v)
        if relative < 1e-12:
            return 0.0
        alpha = direction * pitch - math.atan2(v, wind) if wind > 1e-9 else 0.0
        cl = max(-1.2, min(1.2, slope * alpha))
        q_rel = .5 * RHO * relative ** 2
        lift = q_rel * chord * span * cl
        drag = q_rel * chord * span * (cd0 + cd2 * cl * cl)
        return lift * wind / relative - drag * v / relative
    if config.id == 'TZ-025':
        active_area, arm, cd_diff, static = config.extra
        wind = gust(t, scenario)
        exposure = abs(math.sin(x + math.pi / 4))
        relative = wind - arm * v * exposure
        torque = math.copysign(.5 * RHO * relative ** 2, relative) * active_area * arm * cd_diff * exposure
        if abs(v) < 1e-6 and torque < static:
            return 0.0
        return torque
    raise ValueError(config.id)


def event(state: State, config: Config, t: float):
    if config.id in {'TZ-001', 'TZ-002', 'TZ-004', 'TZ-005'}:
        crossing = ((state.direction == 1 and state.x >= config.threshold) or
                    (state.direction == -1 and state.x <= -config.threshold))
        if not crossing:
            return
        kinetic = .5 * config.mass * state.v * state.v
        if kinetic < config.switch_energy:
            return  # passive switch cannot draw energy from an external supply
        if config.switch_energy:
            state.v = math.copysign(math.sqrt(max(0.0, state.v * state.v - 2 * config.switch_energy / config.mass)), state.v)
        state.direction *= -1
        state.events.append(t)
        state.switch_work += config.switch_energy


def snapshot(state: State, config: Config) -> dict:
    return {'wind': state.wind_work, 'pto': state.pto_work, 'damping': state.damping_work,
            'stop': state.stop_work, 'switch': state.switch_work,
            'energy': storage(config, state.x, state.v)}


def integrate(config: Config, scenario: Scenario, dt: float = .005, duration: float = 30.,
              burn: float = 10., slope: float = 2 * math.pi):
    if duration <= burn or dt <= 0:
        raise ValueError('require duration > burn and dt > 0')
    state = State()
    if burn == 0:
        state.window_start = snapshot(state, config)
    n = int(round(duration / dt))
    burn_i = int(round(burn / dt))
    if abs(n * dt - duration) > 1e-9 or abs(burn_i * dt - burn) > 1e-9:
        raise ValueError('duration and burn must be integer multiples of dt')
    for i in range(n):
        t = i * dt
        x0, v0, direction = state.x, state.v, state.direction

        def step(x, v, d, tt, h):
            def deriv(xx, vv, time):
                f = force(config, time, scenario, xx, vv, d, slope)
                stop, _ = stop_force(config, xx, vv)
                return vv, (f + stop - config.stiffness * xx - (config.damping + config.pto_damping) * vv
                            - coulomb(config, vv)) / config.mass
            def work(xx, vv, time):
                f = force(config, time, scenario, xx, vv, d, slope)
                excess = max(0.0, abs(xx) - config.stop_limit) if config.stop_limit else 0.0
                stop = config.stop_damping * min(1.0, excess / .02) * vv * vv if excess else 0.0
                return f * vv, config.pto_damping * vv * vv, config.damping * vv * vv + coulomb(config, vv) * vv, stop
            k1x, k1v = deriv(x, v, tt)
            k2x, k2v = deriv(x + h*k1x/2, v + h*k1v/2, tt + h/2)
            k3x, k3v = deriv(x + h*k2x/2, v + h*k2v/2, tt + h/2)
            k4x, k4v = deriv(x + h*k3x, v + h*k3v, tt + h)
            xx = x + h * (k1x + 2*k2x + 2*k3x + k4x) / 6
            vv = v + h * (k1v + 2*k2v + 2*k3v + k4v) / 6
            w1 = work(x, v, tt)
            w2 = work(x + h*k1x/2, v + h*k1v/2, tt + h/2)
            w3 = work(x + h*k2x/2, v + h*k2v/2, tt + h/2)
            w4 = work(xx, vv, tt + h)
            works = tuple(h * (w1[j] + 2*w2[j] + 2*w3[j] + w4[j]) / 6 for j in range(4))
            return xx, vv, works

        def add_work(works):
            for j, key in enumerate(('wind_work', 'pto_work', 'damping_work', 'stop_work')):
                setattr(state, key, getattr(state, key) + works[j])

        x1, v1, works = step(x0, v0, direction, t, dt)
        crossing = ((direction == 1 and x0 < config.threshold <= x1) or
                    (direction == -1 and x0 > -config.threshold >= x1)) if config.threshold else False
        if crossing:
            lo, hi = 0.0, dt
            target = direction * config.threshold
            for _ in range(18):
                mid = (lo + hi) / 2
                xm, _, _ = step(x0, v0, direction, t, mid)
                if (direction == 1 and xm < target) or (direction == -1 and xm > target): lo = mid
                else: hi = mid
            h = hi
            xe, ve, first = step(x0, v0, direction, t, h)
            state.x, state.v = target, ve
            add_work(first)
            event(state, config, t + h)
            x1, v1, second = step(state.x, state.v, state.direction, t + h, dt - h)
            add_work(second)
        else:
            add_work(works)
        state.x, state.v = x1, v1
        if burn and i == burn_i - 1:
            state.window_start = snapshot(state, config)
        if t >= burn and i % max(1, int(round(.05 / dt))) == 0:
            f = force(config, t, scenario, state.x, state.v, state.direction, slope)
            state.samples.append((t, state.x, state.v, f, config.pto_damping * state.v ** 2))
    return summarize(config, scenario, state, dt, duration, burn), state.samples


def summarize(config: Config, scenario: Scenario, state: State, dt: float, duration: float, burn: float):
    window = duration - burn
    start = state.window_start
    wind = (state.wind_work - start['wind']) / window
    pto = (state.pto_work - start['pto']) / window
    damping = (state.damping_work - start['damping']) / window
    stop = (state.stop_work - start['stop']) / window
    switch = (state.switch_work - start['switch']) / window
    storage_rate = (storage(config, state.x, state.v) - start['energy']) / window
    switches = sum(1 for t in state.events if t > burn)
    # Net is signed: a candidate that consumes more switching work than it
    # extracts must not silently be presented as zero-output success.
    net = config.eta * pto - switch
    export = max(0.0, net)
    amplitude = max((abs(s[1]) for s in state.samples), default=0.0)
    if config.id == 'TZ-025':
        amplitude = state.x / (2 * math.pi)
    velocity = max((abs(s[2]) for s in state.samples), default=0.0)
    capture = available_power(scenario.wind, config.capture_area)
    envelope = available_power(scenario.wind, ENVELOPE)
    return {
        'id': config.id, 'name': config.name, 'scenario': scenario.name, 'wind_m_s': scenario.wind,
        'ti': scenario.ti, 'dt_s': dt, 'duration_s': duration, 'burn_s': burn,
        'capture_area_m2': config.capture_area, 'envelope_area_m2': ENVELOPE,
        'net_power_w': net, 'export_power_w': export, 'gross_pto_w': pto, 'wind_work_w': wind,
        'damping_w': damping, 'stop_loss_w': stop, 'switch_loss_w': switch,
        'conversion_loss_w': (1 - config.eta) * pto, 'storage_rate_w': storage_rate,
        'switches': switches, 'amplitude': amplitude, 'max_speed': velocity,
        'cp_capture': net / capture if capture else 0.0,
        'cp_envelope': net / envelope if envelope else 0.0,
        'energy_balance_error_w': wind - pto - damping - stop - switch - storage_rate,
        'evidence': 'synthetic gust; RK4 lumped ODE; not CFD or experiment',
    }


def wake_model(config: Config, scenario: Scenario, dt: float = .005, duration: float = 30., burn: float = 10.):
    tap_diameter, bluff_diameter, st, cp, crack = config.extra
    tap_area = 6 * math.pi * (tap_diameter / 2) ** 2
    f = st * scenario.wind / bluff_diameter if scenario.wind else 0.0
    coherence = max(.1, min(.9, 1 - 3 * scenario.ti))
    total = gross = loss = 0.0
    count = 0
    samples = []
    for i in range(int(round(duration / dt))):
        t = i * dt
        if t < burn:
            continue
        q = dynamic_pressure(t, scenario)
        values = [cp * q * coherence * math.sin(2 * math.pi * f * t - j * math.pi / 3) for j in range(6)]
        delta = max(values) - min(values)
        effective = max(0.0, delta - crack)
        flow = .6 * tap_area * math.sqrt(2 * effective / RHO) if effective else 0.0
        raw = delta * flow
        lost = crack * flow
        net = config.eta * max(0.0, raw - lost)
        total += net
        gross += raw
        loss += lost
        count += 1
        if i % max(1, int(round(.05 / dt))) == 0:
            samples.append((t, delta, flow, raw, net))
    avg = lambda x: x / count if count else 0.0
    capture = available_power(scenario.wind, config.capture_area)
    envelope = available_power(scenario.wind, ENVELOPE)
    net = avg(total)
    return {'id': config.id, 'name': config.name, 'scenario': scenario.name, 'wind_m_s': scenario.wind,
            'ti': scenario.ti, 'dt_s': dt, 'duration_s': duration, 'burn_s': burn,
            'capture_area_m2': config.capture_area, 'envelope_area_m2': ENVELOPE,
            'net_power_w': net, 'export_power_w': max(0.0, net), 'gross_pto_w': avg(gross),
            'wind_work_w': avg(gross), 'damping_w': avg(loss), 'stop_loss_w': 0., 'switch_loss_w': 0.,
            'conversion_loss_w': (1 - config.eta) * (avg(gross) - avg(loss)), 'storage_rate_w': 0.,
            'switches': 0, 'amplitude': coherence, 'max_speed': 0.,
            'cp_capture': net / capture if capture else 0., 'cp_envelope': net / envelope if envelope else 0.,
            'energy_balance_error_w': 0., 'evidence': 'synthetic wake pressure and orifice; no wake CFD'}, samples


def reference(scenario: Scenario):
    cp = betz_cp()
    power = available_power(scenario.wind, ENVELOPE) * cp
    return {'id': 'REF-BETZ', 'name': 'Ideal bare actuator disk (theory control)', 'scenario': scenario.name,
            'wind_m_s': scenario.wind, 'ti': scenario.ti, 'dt_s': 0., 'duration_s': 0., 'burn_s': 0.,
            'capture_area_m2': ENVELOPE, 'envelope_area_m2': ENVELOPE,
            'net_power_w': power, 'export_power_w': power, 'gross_pto_w': power, 'wind_work_w': power,
            'damping_w': 0., 'stop_loss_w': 0., 'switch_loss_w': 0., 'conversion_loss_w': 0.,
            'storage_rate_w': 0., 'switches': 0, 'amplitude': 0., 'max_speed': 0.,
            'cp_capture': cp if scenario.wind else 0., 'cp_envelope': cp if scenario.wind else 0.,
            'energy_balance_error_w': 0., 'evidence': 'ideal momentum theory; not a candidate or a measured turbine'}
