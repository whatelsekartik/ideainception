import math
import unittest

from model import CONFIGS, SCENARIOS, State, available_power, betz_cp, event, integrate, wake_model
from panel import solve


class ModelTests(unittest.TestCase):
    def test_betz_and_available_power(self):
        self.assertAlmostEqual(betz_cp(), 16 / 27, places=14)
        self.assertAlmostEqual(available_power(8.5, 10), .5 * 1.225 * 10 * 8.5 ** 3, places=12)

    def test_zero_wind_all_candidates(self):
        for config in CONFIGS.values():
            with self.subTest(config=config.id):
                result, _ = wake_model(config, SCENARIOS[2], dt=.01, duration=2, burn=1) if config.id == 'TZ-003' else integrate(config, SCENARIOS[2], dt=.01, duration=2, burn=1)
                self.assertEqual(result['net_power_w'], 0)
                self.assertEqual(result['energy_balance_error_w'], 0)

    def test_switch_cost_is_paid_from_kinetic_energy(self):
        config = CONFIGS['TZ-002']
        state = State(x=.04, v=1.0, direction=1)
        before = .5 * config.mass * state.v ** 2
        event(state, config, 1.0)
        after = .5 * config.mass * state.v ** 2
        self.assertEqual(state.direction, -1)
        self.assertAlmostEqual(before - after, config.switch_energy, places=12)
        self.assertEqual(state.switch_work, config.switch_energy)

    def test_switch_is_blocked_without_energy(self):
        config = CONFIGS['TZ-001']
        state = State(x=.002, v=.001, direction=1)
        event(state, config, 1.0)
        self.assertEqual(state.direction, 1)
        self.assertEqual(state.switches if hasattr(state, 'switches') else len(state.events), 0)

    def test_energy_closure(self):
        for cid in ('TZ-002', 'TZ-004', 'TZ-005', 'TZ-025'):
            config = CONFIGS[cid]
            with self.subTest(config=cid):
                result, _ = integrate(config, SCENARIOS[0], dt=.005, duration=20, burn=10)
                self.assertLess(abs(result['energy_balance_error_w']), max(.02, .01 * abs(result['wind_work_w'])))
                self.assertGreater(result['net_power_w'], 0)

    def test_wake_cracking_loss(self):
        from dataclasses import replace
        config = CONFIGS['TZ-003']
        def output(crack):
            extra = (config.extra[0], config.extra[1], config.extra[2], config.extra[3], crack)
            return wake_model(replace(config, extra=extra), SCENARIOS[0], dt=.01, duration=10, burn=5)[0]['net_power_w']
        self.assertGreater(output(0), output(5))

    def test_panel_lift_and_boundary_residual(self):
        coarse = solve(8, 5)
        fine = solve(256, 5)
        self.assertGreater(fine['cl'], 0)
        self.assertAlmostEqual(fine['cl'], 2 * math.pi * math.sin(math.radians(5)), places=10)
        self.assertLess(fine['max_no_penetration_residual'], 1e-12)
        self.assertAlmostEqual(coarse['cl'], fine['cl'], places=10)
        self.assertLess(fine['panel_integral_l2_error_relative'], coarse['panel_integral_l2_error_relative'])


if __name__ == '__main__':
    unittest.main()
